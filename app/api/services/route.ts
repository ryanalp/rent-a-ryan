import { NextResponse } from 'next/server';
import {
  FIRESTORE_PERMISSION_ERROR_MESSAGE,
  FirebaseConfigError,
  getAdminDb,
  isFirebaseConfigured,
  isFirestorePermissionDeniedError,
} from '@/lib/server/firebase-admin';

export const dynamic = 'force-dynamic';

export interface FirestoreServiceDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  active: boolean;
  category: 'hangout' | 'food' | 'brain';
  isAddon: boolean;
  displayOrder: number;
}

export async function GET() {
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
    const snapshot = await db
      .collection('services')
      .orderBy('displayOrder', 'asc')
      .get();

    const services: FirestoreServiceDTO[] = [];
    for (const doc of snapshot.docs) {
      const data = doc.data();
      if (data.active !== true) continue;
      services.push({
        id: typeof data.id === 'string' ? data.id : doc.id,
        name: String(data.name ?? ''),
        description: String(data.description ?? ''),
        price: Number(data.price ?? 0),
        duration: Number(data.duration ?? 0),
        active: true,
        category:
          data.category === 'food' || data.category === 'brain' ? data.category : 'hangout',
        isAddon: Boolean(data.isAddon),
        displayOrder: Number(data.displayOrder ?? 999),
      });
    }

    return NextResponse.json({ services }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    if (err instanceof FirebaseConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (isFirestorePermissionDeniedError(err)) {
      console.warn('GET /api/services: Firestore access denied (check IAM or service account env vars).');
      return NextResponse.json(
        { error: FIRESTORE_PERMISSION_ERROR_MESSAGE },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    console.error('GET /api/services failed:', err);
    return NextResponse.json({ error: 'Failed to load services from Firestore.' }, { status: 500 });
  }
}
