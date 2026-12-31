import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import {
  DATE_PATTERN,
  ReservedSlotRange,
  TIME_PATTERN,
  formatDateLabel,
  formatMinutes12Hour,
  getTimezoneAbbr,
  isValidDateString,
  normalizeAvailabilitySettings,
  validateSlotAgainstSettings,
} from '@/lib/server/availability';
import { generateBookingReference, normalizePhoneDigits } from '@/lib/server/booking-utils';
import {
  FIRESTORE_PERMISSION_ERROR_MESSAGE,
  FirebaseConfigError,
  getAdminDb,
  isFirebaseConfigured,
  isFirestorePermissionDeniedError,
} from '@/lib/server/firebase-admin';

export const dynamic = 'force-dynamic';

const CreateBookingSchema = z.object({
  guestName: z.string().trim().min(1, 'Please enter your name.').max(100, 'Name is too long.'),
  whatsapp: z
    .string()
    .trim()
    .min(7, 'Please enter a valid WhatsApp number.')
    .max(24, 'WhatsApp number is too long.')
    .refine((val) => normalizePhoneDigits(val).length >= 8, {
      message: 'Please enter a valid WhatsApp number (at least 8 digits).',
    }),
  email: z
    .string()
    .trim()
    .max(160, 'Email is too long.')
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'Please enter a valid email address or leave it blank.',
    }),
  location: z.string().trim().max(160, 'Location is too long.').optional().or(z.literal('')),
  notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.').optional().or(z.literal('')),
  bookingDate: z
    .string()
    .trim()
    .regex(DATE_PATTERN, 'Invalid booking date format.')
    .refine(isValidDateString, 'Invalid booking date.'),
  startTime: z.string().trim().regex(TIME_PATTERN, 'Invalid start time format.'),
  serviceIds: z
    .array(z.string().trim().min(1).max(64))
    .min(1, 'Please select at least one quest.')
    .max(10, 'Too many quests selected.'),
  idempotencyKey: z.string().trim().max(100).optional(),
});

class BookingValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

interface ServiceSnapshot {
  id: string;
  name: string;
  price: number;
  duration: number;
  isAddon: boolean;
}

export async function POST(req: NextRequest) {
  if (!isFirebaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Firebase Admin is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.',
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = CreateBookingSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || 'Invalid booking details.' },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const uniqueServiceIds = Array.from(new Set(input.serviceIds));

  try {
    const db = getAdminDb();

    // Always re-fetch real service prices and durations from Firestore (never trust client totals)
    const serviceRefs = uniqueServiceIds.map((id) => db.collection('services').doc(id));
    const serviceDocs = await db.getAll(...serviceRefs);

    const services: ServiceSnapshot[] = [];
    for (let i = 0; i < serviceDocs.length; i++) {
      const doc = serviceDocs[i]!;
      if (!doc.exists) {
        return NextResponse.json(
          { error: `Selected quest "${uniqueServiceIds[i]}" was not found.` },
          { status: 400 }
        );
      }
      const data = doc.data()!;
      if (data.active !== true) {
        return NextResponse.json(
          { error: `Quest "${String(data.name || doc.id)}" is currently unavailable.` },
          { status: 409 }
        );
      }
      services.push({
        id: doc.id,
        name: String(data.name),
        price: Number(data.price),
        duration: Number(data.duration),
        isAddon: Boolean(data.isAddon),
      });
    }

    const totalPrice = services.reduce((sum, s) => sum + s.price, 0);
    const totalDuration = services.reduce((sum, s) => sum + s.duration, 0);

    if (totalDuration <= 0) {
      return NextResponse.json(
        { error: 'Please select at least one main quest (not just an add-on).' },
        { status: 400 }
      );
    }

    const locationRequired = services.some((s) => !s.isAddon);
    const cleanLocation = input.location?.trim() || (locationRequired ? 'Spot TBD' : '');

    const dateLabel = formatDateLabel(input.bookingDate);
    const normalizedPhone = normalizePhoneDigits(input.whatsapp);

    const result = await db.runTransaction(async (tx) => {
      const settingsRef = db.collection('settings').doc('availability');
      const dayLockRef = db.collection('dayLocks').doc(input.bookingDate);
      const dayBookingsQuery = db
        .collection('bookings')
        .where('bookingDate', '==', input.bookingDate);

      const [settingsDoc, dayLockDoc, dayBookingsSnap] = await Promise.all([
        tx.get(settingsRef),
        tx.get(dayLockRef),
        tx.get(dayBookingsQuery),
      ]);

      const settings = normalizeAvailabilitySettings(
        settingsDoc.exists ? (settingsDoc.data() as Record<string, unknown>) : undefined
      );

      // Duplicate submission protection via idempotency key or identical recent booking
      for (const existingDoc of dayBookingsSnap.docs) {
        const existingData = existingDoc.data();
        if (
          input.idempotencyKey &&
          existingData.idempotencyKey === input.idempotencyKey
        ) {
          return {
            duplicate: true,
            booking: {
              bookingReference: existingDoc.id,
              guestName: String(existingData.guestName),
              whatsapp: String(existingData.whatsapp),
              email: existingData.email ? String(existingData.email) : null,
              location: existingData.location ? String(existingData.location) : null,
              notes: existingData.notes ? String(existingData.notes) : null,
              services: existingData.services as ServiceSnapshot[],
              bookingDate: String(existingData.bookingDate),
              dateLabel: String(existingData.dateLabel || formatDateLabel(input.bookingDate)),
              startTime: String(existingData.startTime),
              endTime: String(existingData.endTime),
              startTimeLabel: String(existingData.startTimeLabel || existingData.startTime),
              endTimeLabel: String(existingData.endTimeLabel || existingData.endTime),
              startMinutes: Number(existingData.startMinutes),
              endMinutes: Number(existingData.endMinutes),
              totalPrice: Number(existingData.totalPrice),
              totalDuration: Number(existingData.totalDuration),
              timezone: settings.timezone,
              status: 'confirmed' as const,
            },
          };
        }
      }

      // Build reserved slot list from BOTH dayLocks and bookings docs for airtight overlap prevention
      const reservedRanges: ReservedSlotRange[] = [];
      const lockReserved: Array<{ bookingReference: string; startMinutes: number; endMinutes: number }> = [];

      if (dayLockDoc.exists) {
        const lockData = dayLockDoc.data();
        if (Array.isArray(lockData?.reservedSlots)) {
          for (const slot of lockData.reservedSlots) {
            const s = Number(slot?.startMinutes);
            const e = Number(slot?.endMinutes);
            if (Number.isFinite(s) && Number.isFinite(e) && e > s) {
              reservedRanges.push({ startMinutes: s, endMinutes: e });
              lockReserved.push({
                bookingReference: String(slot?.bookingReference || ''),
                startMinutes: s,
                endMinutes: e,
              });
            }
          }
        }
      }

      for (const existingDoc of dayBookingsSnap.docs) {
        const existingData = existingDoc.data();
        if (existingData.status && existingData.status !== 'confirmed') continue;
        const s = Number(existingData.startMinutes);
        const e = Number(existingData.endMinutes);
        if (Number.isFinite(s) && Number.isFinite(e) && e > s) {
          reservedRanges.push({ startMinutes: s, endMinutes: e });
          if (
            normalizePhoneDigits(String(existingData.whatsapp || '')) === normalizedPhone &&
            s === Number(input.startTime.split(':')[0]) * 60 + Number(input.startTime.split(':')[1])
          ) {
            throw new BookingValidationError(
              'You already confirmed this exact slot. Check your confirmation ticket.',
              409
            );
          }
        }
      }

      const validation = validateSlotAgainstSettings({
        dateStr: input.bookingDate,
        startTime: input.startTime,
        durationMinutes: totalDuration,
        settings,
        reservedRanges,
      });

      if (!validation.valid) {
        throw new BookingValidationError(validation.error, validation.status);
      }

      // Generate a unique booking reference (RR-2027-XXXX)
      let bookingReference = generateBookingReference();
      let attempts = 0;
      while (attempts < 5) {
        const existingRefDoc = await tx.get(db.collection('bookings').doc(bookingReference));
        if (!existingRefDoc.exists) break;
        bookingReference = generateBookingReference();
        attempts++;
      }

      const tzAbbr = getTimezoneAbbr(settings.timezone);
      const startTimeLabel = `${formatMinutes12Hour(validation.startMinutes)} ${tzAbbr}`;
      const endTimeLabel = `${formatMinutes12Hour(validation.endMinutes)} ${tzAbbr}`;

      const bookingRef = db.collection('bookings').doc(bookingReference);
      const bookingDocData = {
        bookingReference,
        guestName: input.guestName,
        whatsapp: input.whatsapp,
        email: input.email ? input.email.trim() : null,
        location: cleanLocation || null,
        notes: input.notes ? input.notes.trim() : null,
        services,
        bookingDate: input.bookingDate,
        dateLabel,
        startTime: input.startTime,
        endTime: validation.endTime,
        startTimeLabel,
        endTimeLabel,
        startMinutes: validation.startMinutes,
        endMinutes: validation.endMinutes,
        totalPrice,
        totalDuration,
        timezone: settings.timezone,
        status: 'confirmed' as const,
        ...(input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : {}),
        createdAt: FieldValue.serverTimestamp(),
      };

      tx.set(bookingRef, bookingDocData);

      const updatedReserved = [
        ...lockReserved,
        {
          bookingReference,
          startMinutes: validation.startMinutes,
          endMinutes: validation.endMinutes,
        },
      ];

      tx.set(
        dayLockRef,
        {
          date: input.bookingDate,
          bookingCount: updatedReserved.length,
          reservedSlots: updatedReserved,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      return {
        duplicate: false,
        booking: {
          bookingReference,
          guestName: input.guestName,
          whatsapp: input.whatsapp,
          email: input.email ? input.email.trim() : null,
          location: cleanLocation || null,
          notes: input.notes ? input.notes.trim() : null,
          services,
          bookingDate: input.bookingDate,
          dateLabel,
          startTime: input.startTime,
          endTime: validation.endTime,
          startTimeLabel,
          endTimeLabel,
          startMinutes: validation.startMinutes,
          endMinutes: validation.endMinutes,
          totalPrice,
          totalDuration,
          timezone: settings.timezone,
          status: 'confirmed' as const,
        },
      };
    });

    return NextResponse.json(
      result,
      { status: result.duplicate ? 200 : 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    if (err instanceof BookingValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof FirebaseConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (isFirestorePermissionDeniedError(err)) {
      console.warn('POST /api/bookings: Firestore access denied (check IAM or service account env vars).');
      return NextResponse.json(
        { error: FIRESTORE_PERMISSION_ERROR_MESSAGE },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    console.error('POST /api/bookings failed:', err);
    return NextResponse.json(
      { error: 'Unable to save booking right now. Please try again.' },
      { status: 500 }
    );
  }
}
