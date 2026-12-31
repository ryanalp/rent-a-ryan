import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/server/admin-auth';
import {
  formatDateLabel,
  getNowInTimezone,
  normalizeAvailabilitySettings,
} from '@/lib/server/availability';
import {
  buildAdminCustomerEmailLink,
  buildAdminCustomerWhatsAppLink,
} from '@/lib/server/booking-utils';
import {
  FIRESTORE_PERMISSION_ERROR_MESSAGE,
  FirebaseConfigError,
  getAdminDb,
  isFirebaseConfigured,
  isFirestorePermissionDeniedError,
} from '@/lib/server/firebase-admin';

export const dynamic = 'force-dynamic';

export interface AdminBookingItem {
  bookingReference: string;
  guestName: string;
  whatsapp: string;
  email: string | null;
  location: string | null;
  notes: string | null;
  services: Array<{
    id: string;
    name: string;
    price: number;
    duration: number;
    isAddon?: boolean;
  }>;
  bookingDate: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  startTimeLabel: string;
  endTimeLabel: string;
  startMinutes: number;
  endMinutes: number;
  totalPrice: number;
  totalDuration: number;
  status: 'confirmed';
  createdAt: string | null;
  whatsappLink: string;
  emailLink: string | null;
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isFirebaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Firebase Admin is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.',
      },
      { status: 503 }
    );
  }

  try {
    const db = getAdminDb();

    const [settingsDoc, bookingsSnap] = await Promise.all([
      db.collection('settings').doc('availability').get(),
      db.collection('bookings').limit(200).get(),
    ]);

    const settings = normalizeAvailabilitySettings(
      settingsDoc.exists ? (settingsDoc.data() as Record<string, unknown>) : undefined
    );
    const now = getNowInTimezone(settings.timezone);

    const upcoming: AdminBookingItem[] = [];
    const past: AdminBookingItem[] = [];

    for (const doc of bookingsSnap.docs) {
      const data = doc.data();
      const bookingDate = String(data.bookingDate || '');
      const startMinutes = Number(data.startMinutes ?? 0);
      const endMinutes = Number(data.endMinutes ?? 0);
      const dateLabel = String(data.dateLabel || (bookingDate ? formatDateLabel(bookingDate) : ''));
      const startTimeLabel = String(data.startTimeLabel || data.startTime || '');
      const endTimeLabel = String(data.endTimeLabel || data.endTime || '');
      const guestName = String(data.guestName || '');
      const whatsapp = String(data.whatsapp || '');
      const email = typeof data.email === 'string' && data.email.trim() ? data.email.trim() : null;
      const location =
        typeof data.location === 'string' && data.location.trim() ? data.location.trim() : null;
      const notes = typeof data.notes === 'string' && data.notes.trim() ? data.notes.trim() : null;

      let createdAtIso: string | null = null;
      const rawCreatedAt = data.createdAt as { toDate?: () => Date } | string | undefined;
      if (rawCreatedAt && typeof rawCreatedAt === 'object' && typeof rawCreatedAt.toDate === 'function') {
        createdAtIso = rawCreatedAt.toDate().toISOString();
      } else if (typeof rawCreatedAt === 'string') {
        createdAtIso = rawCreatedAt;
      }

      const item: AdminBookingItem = {
        bookingReference: String(data.bookingReference || doc.id),
        guestName,
        whatsapp,
        email,
        location,
        notes,
        services: Array.isArray(data.services) ? data.services : [],
        bookingDate,
        dateLabel,
        startTime: String(data.startTime || ''),
        endTime: String(data.endTime || ''),
        startTimeLabel,
        endTimeLabel,
        startMinutes,
        endMinutes,
        totalPrice: Number(data.totalPrice ?? 0),
        totalDuration: Number(data.totalDuration ?? 0),
        status: 'confirmed',
        createdAt: createdAtIso,
        whatsappLink: buildAdminCustomerWhatsAppLink({
          customerPhone: whatsapp,
          guestName,
          bookingReference: String(data.bookingReference || doc.id),
          dateLabel,
          startTimeLabel,
          location,
        }),
        emailLink: buildAdminCustomerEmailLink({
          email,
          guestName,
          bookingReference: String(data.bookingReference || doc.id),
          dateLabel,
          startTimeLabel,
        }),
      };

      const isPast =
        bookingDate < now.dateStr ||
        (bookingDate === now.dateStr && endMinutes <= now.minutes);

      if (isPast) {
        past.push(item);
      } else {
        upcoming.push(item);
      }
    }

    upcoming.sort((a, b) =>
      a.bookingDate === b.bookingDate
        ? a.startMinutes - b.startMinutes
        : a.bookingDate.localeCompare(b.bookingDate)
    );
    past.sort((a, b) =>
      a.bookingDate === b.bookingDate
        ? b.startMinutes - a.startMinutes
        : b.bookingDate.localeCompare(a.bookingDate)
    );

    return NextResponse.json(
      {
        timezone: settings.timezone,
        upcoming,
        past,
        bookings: [...upcoming, ...past],
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    if (err instanceof FirebaseConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (isFirestorePermissionDeniedError(err)) {
      console.warn('GET /api/admin/bookings: Firestore access denied (check IAM or service account env vars).');
      return NextResponse.json(
        { error: FIRESTORE_PERMISSION_ERROR_MESSAGE },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    console.error('GET /api/admin/bookings failed:', err);
    return NextResponse.json(
      { error: 'Failed to load bookings.' },
      { status: 500 }
    );
  }
}
