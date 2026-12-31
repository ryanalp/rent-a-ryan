import { App, applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { Firestore, getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export class FirebaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FirebaseConfigError';
  }
}

export const FIRESTORE_PERMISSION_ERROR_MESSAGE =
  'Firestore permission denied. Grant roles/datastore.user to the server service account or configure FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.';

export function isFirestorePermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const candidate = err as { code?: unknown; message?: unknown };
  if (candidate.code === 7 || candidate.code === '7' || candidate.code === 'permission-denied') {
    return true;
  }
  if (typeof candidate.message === 'string' && candidate.message.includes('PERMISSION_DENIED')) {
    return true;
  }
  return false;
}

function getExplicitCredentials() {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();

  if (projectId && clientEmail && rawPrivateKey) {
    return {
      projectId,
      clientEmail,
      privateKey: rawPrivateKey.replace(/\\n/g, '\n'),
    };
  }
  return null;
}

export function getResolvedDatabaseId(): string | undefined {
  const envDb = process.env.FIREBASE_DATABASE_ID?.trim();
  if (envDb && envDb !== '(default)') return envDb;

  const configDb = firebaseConfig.firestoreDatabaseId?.trim();
  if (configDb && configDb !== '(default)') return configDb;

  return undefined;
}

export function isFirebaseConfigured(): boolean {
  if (getExplicitCredentials()) return true;
  return Boolean(
    firebaseConfig.projectId &&
      firebaseConfig.projectId !== 'remixed-project-id'
  );
}

let cachedApp: App | null = null;
let cachedDb: Firestore | null = null;

export function getAdminApp(): App {
  if (cachedApp) return cachedApp;
  if (getApps().length > 0) {
    cachedApp = getApps()[0]!;
    return cachedApp;
  }

  const explicit = getExplicitCredentials();
  if (explicit) {
    cachedApp = initializeApp({
      credential: cert(explicit),
      projectId: explicit.projectId,
    });
    return cachedApp;
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() || firebaseConfig.projectId?.trim();

  if (!projectId || projectId === 'remixed-project-id') {
    throw new FirebaseConfigError(
      'Firebase Admin credentials are not configured on the server. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.'
    );
  }

  cachedApp = initializeApp({
    credential: applicationDefault(),
    projectId,
  });

  return cachedApp;
}

export function getAdminDb(): Firestore {
  if (cachedDb) return cachedDb;
  const app = getAdminApp();
  const databaseId = getResolvedDatabaseId();
  cachedDb = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  return cachedDb;
}
