import { NextRequest, NextResponse } from 'next/server';
import {
  ReservedSlotRange,
  computeAvailableSlots,
  getTimezoneAbbr,
  isValidDateString,
  normalizeAvailabilitySettings,
} from '@/lib/server/availability';
import {
  FIRESTORE_PERMISSION_ERROR_MESSAGE,
  FirebaseConfigError,
  getAdminDb,
  isFirebaseConfigured,
  isFirestorePermissionDeniedError,
} from '@/lib/server/firebase-admin';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dateStr = (searchParams.get('date') || '').trim();
  const rawDuration = searchParams.get('duration');
  const durationMinutes = Number(rawDuration);

  if (!isValidDateString(dateStr)) {
    return NextResponse.json(
      { error: 'Query param "date" must be a valid YYYY-MM-DD date.' },
      { status: 400 }
    );
  }

  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0 || durationMinutes > 720) {
    return NextResponse.json(
      { error: 'Query param "duration" must be a positive number of minutes (1-720).' },
      { status: 400 }
    );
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
      db.collection('bookings').where('bookingDate', '==', dateStr).get(),
    ]);

    const settings = normalizeAvailabilitySettings(
      settingsDoc.exists ? (settingsDoc.data() as Record<string, unknown>) : undefined
    );

    const reservedRanges: ReservedSlotRange[] = [];
    for (const doc of bookingsSnap.docs) {
      const data = doc.data();
      if (data.status && data.status !== 'confirmed') continue;
      const startMinutes = Number(data.startMinutes);
      const endMinutes = Number(data.endMinutes);
      if (Number.isFinite(startMinutes) && Number.isFinite(endMinutes) && endMinutes > startMinutes) {
        reservedRanges.push({ startMinutes, endMinutes });
      }
    }

    const result = computeAvailableSlots({
      dateStr,
      durationMinutes: Math.ceil(durationMinutes),
      settings,
      reservedRanges,
    });

    return NextResponse.json(
      {
        date: dateStr,
        timezone: settings.timezone,
        timezoneAbbr: getTimezoneAbbr(settings.timezone),
        duration: Math.ceil(durationMinutes),
        available: result.available,
        reason: result.reason ?? null,
        slots: result.slots,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    if (err instanceof FirebaseConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (isFirestorePermissionDeniedError(err)) {
      console.warn('GET /api/availability: Firestore access denied (check IAM or service account env vars).');
      return NextResponse.json(
        { error: FIRESTORE_PERMISSION_ERROR_MESSAGE },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    console.error('GET /api/availability failed:', err);
    return NextResponse.json(
      { error: 'Failed to check availability.' },
      { status: 500 }
    );
  }
}
