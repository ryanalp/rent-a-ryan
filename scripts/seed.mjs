import { readFileSync } from 'node:fs';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

/**
 * One-time seed script for Rent Ryan 2027 Firestore database.
 *
 * Usage:
 *   FIREBASE_PROJECT_ID=... FIREBASE_CLIENT_EMAIL=... FIREBASE_PRIVATE_KEY=... node scripts/seed.mjs
 */

let fileConfig = {};
try {
  fileConfig = JSON.parse(readFileSync(new URL('../firebase-applet-config.json', import.meta.url), 'utf8'));
} catch {
  // Optional when running purely from environment variables
}

const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || fileConfig.projectId;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
const rawDatabaseId =
  process.env.FIREBASE_DATABASE_ID?.trim() || fileConfig.firestoreDatabaseId?.trim();
const databaseId = rawDatabaseId && rawDatabaseId !== '(default)' ? rawDatabaseId : undefined;

if (!projectId || !clientEmail || !rawPrivateKey) {
  console.error(
    'Missing required env vars: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY.'
  );
  process.exit(1);
}

const privateKey = rawPrivateKey.replace(/\\n/g, '\n');

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });

const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);

const INITIAL_SERVICES = [
  {
    id: 'meet-ryan',
    name: 'Meet Ryan',
    description:
      'Half an hour of Ryan IRL. Low commitment, like a free trial that costs 500 rupees.',
    price: 500,
    duration: 30,
    active: true,
    category: 'hangout',
    isAddon: false,
    displayOrder: 1,
  },
  {
    id: 'cheesecake',
    name: 'Eat cheesecake with Ryan',
    description:
      '60 minutes of elite dessert vibes. Plot twist: you still have to buy the cheesecake.',
    price: 1000,
    duration: 60,
    active: true,
    category: 'food',
    isAddon: false,
    displayOrder: 2,
  },
  {
    id: 'food-drinks',
    name: 'Food + drinks with Ryan',
    description:
      '90 minutes of eating and judging the menu together. Iced coffee strongly encouraged.',
    price: 1500,
    duration: 90,
    active: true,
    category: 'food',
    isAddon: false,
    displayOrder: 3,
  },
  {
    id: 'movie',
    name: 'Watch a movie with Ryan',
    description:
      '3 hours of cinema plus whispered commentary about plot holes you did not notice.',
    price: 3000,
    duration: 180,
    active: true,
    category: 'hangout',
    isAddon: false,
    displayOrder: 4,
  },
  {
    id: 'chef',
    name: 'Rent Ryan as personal chef',
    description:
      '3 hours of questionable culinary energy. Smoke alarm survival rate is currently 98%.',
    price: 6000,
    duration: 180,
    active: true,
    category: 'food',
    isAddon: false,
    displayOrder: 5,
  },
  {
    id: 'yapping',
    name: 'Listen to your problems / Unlimited yapping',
    description:
      'Trauma dump or let Ryan yap for an hour straight. Both modes are fully supported.',
    price: 750,
    duration: 60,
    active: true,
    category: 'brain',
    isAddon: false,
    displayOrder: 6,
  },
  {
    id: 'advice',
    name: 'Unsolicited life advice (add-on)',
    description:
      'He was going to give it to you anyway, now it is just on the receipt.',
    price: 250,
    duration: 0,
    active: true,
    category: 'brain',
    isAddon: true,
    displayOrder: 7,
  },
  {
    id: 'study',
    name: 'Study session',
    description:
      '90 minutes of pretending to lock in, punctuated by 40 minutes of side quests.',
    price: 1000,
    duration: 90,
    active: true,
    category: 'brain',
    isAddon: false,
    displayOrder: 8,
  },
  {
    id: 'teach',
    name: 'Teach you something random',
    description:
      'Leave with a weirdly specific CS or trivia fact you will never use again.',
    price: 500,
    duration: 30,
    active: true,
    category: 'brain',
    isAddon: false,
    displayOrder: 9,
  },
  {
    id: 'adventure',
    name: 'Accompany you on an adventure',
    description:
      '4 hours of errands, random detours, and "trust me, I know a shortcut" energy.',
    price: 2500,
    duration: 240,
    active: true,
    category: 'hangout',
    isAddon: false,
    displayOrder: 10,
  },
];

const DEFAULT_AVAILABILITY = {
  timezone: 'Asia/Karachi',
  workingDays: [0, 1, 2, 3, 4, 5, 6],
  timeWindows: [{ start: '11:00', end: '23:00' }],
  slotIntervalMinutes: 30,
  unavailableDates: [],
};

async function main() {
  const batch = db.batch();

  for (const service of INITIAL_SERVICES) {
    const ref = db.collection('services').doc(service.id);
    batch.set(ref, service, { merge: true });
  }

  const availabilityRef = db.collection('settings').doc('availability');
  const existingAvailability = await availabilityRef.get();
  if (!existingAvailability.exists) {
    batch.set(availabilityRef, {
      ...DEFAULT_AVAILABILITY,
      updatedAt: FieldValue.serverTimestamp(),
    });
    console.log('Queued creation of settings/availability');
  } else {
    console.log('settings/availability already exists — preserving existing configuration.');
  }

  await batch.commit();
  console.log(`Seeded ${INITIAL_SERVICES.length} services successfully.`);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
