export type QuestCategory = 'hangout' | 'food' | 'brain';
export type QuestGroupId = 'just-ryan' | 'food' | 'brain';

export type QuestIconName =
  | 'hand'
  | 'utensils'
  | 'film'
  | 'message'
  | 'brain'
  | 'book'
  | 'graduation'
  | 'mountain'
  | 'chef'
  | 'cake';

export interface QuestService {
  id: string;
  code: string;
  name: string;
  price: number;
  duration: string;
  shortDuration: string;
  minutes: number;
  category: QuestCategory;
  group: QuestGroupId;
  isAddon?: boolean;
  location: string;
  image: string;
  icon: QuestIconName;
  desc: string;
  included: string[];
  notIncluded: string[];
}

export interface KnownBug {
  id: string;
  title: string;
  meta: string;
  variant: 'warm' | 'lavender';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BookingDateOption {
  id: string;
  dayShort: string;
  label: string;
  isoDate: string;
  monthLabel: string;
  disabled?: boolean;
  disabledReason?: string;
  slots: TimeSlotOption[];
}

export interface TimeSlotOption {
  time: string;
  shortTime: string;
  hour24: number;
  minute: number;
  booked?: boolean;
}

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: string;
  ticketCode: string;
  createdAt: string;
  guestName: string;
  whatsapp: string;
  email?: string;
  location: string;
  notes?: string;
  dateId: string;
  dateLabel: string;
  isoDate: string;
  timeSlot: string;
  timeHour24: number;
  timeMinute: number;
  items: {
    id: string;
    name: string;
    price: number;
    duration: string;
    minutes: number;
    isAddon?: boolean;
  }[];
  totalPrice: number;
  totalMinutes: number;
  status: BookingStatus;
}

export const IMAGES = {
  ryanPortrait: '/images/ryan-portrait.jpg',
  ryanRealTongue: '/images/ryan-real-tongue.jpg',
  ryanRealMirror: '/images/ryan-real-mirror.jpg',
  cheesecakeQuest: '/images/cheesecake-quest.jpg',
  chefQuest: '/images/chef-quest.jpg',
  stickerSideEye: '/images/wa/side-eye.png',
  stickerPrincess: '/images/wa/princess.png',
  stickerDogBlep: '/images/wa/dog-blep.png',
  stickerSweaty: '/images/wa/sweaty.png',
  stickerBroWait: '/images/wa/bro-wait.png',
  stickerMasha: '/images/wa/masha.png',
  stickerSusu: '/images/wa/susu.png',
  faviconR: '/images/favicon-r.png',
  logoRentRyan: '/images/logo-rent-ryan.png',
  sceneChef: '/images/scene-chef.jpg',
  sceneCheesecake: '/images/scene-cheesecake.jpg',
  sceneYapping: '/images/scene-yapping.jpg',
  sceneMovie: '/images/scene-movie.jpg',
  sceneAdventure: '/images/scene-adventure.jpg',
  sceneMeet: '/images/scene-meet.jpg',
} as const;

export const WHATSAPP_STICKERS = [
  { id: 'princess', src: IMAGES.stickerPrincess, label: 'Quest Added', alt: 'Giggling princess sticker' },
  { id: 'sweaty', src: IMAGES.stickerSweaty, label: 'High Roller', alt: 'Sweaty stressed sketch sticker' },
  { id: 'side-eye', src: IMAGES.stickerSideEye, label: 'Side Eye', alt: 'Giant yellow side-eye emoji sticker' },
  { id: 'dog-blep', src: IMAGES.stickerDogBlep, label: 'No Thoughts', alt: 'Goofy brown dog blep sticker' },
  { id: 'bro-wait', src: IMAGES.stickerBroWait, label: 'Hold Up', alt: 'Bro wait hand gesture sticker' },
  { id: 'masha', src: IMAGES.stickerMasha, label: 'Reacted', alt: 'Tongue out reaction sticker' },
  { id: 'susu', src: IMAGES.stickerSusu, label: 'Susu Kardiya', alt: 'Yele susu krdi tere opinion pe meme sticker' },
] as const;

export const SERVICES: QuestService[] = [
  {
    id: 'meet-ryan',
    code: 'QUEST_01 · HANGOUT',
    name: 'Meet Ryan',
    price: 500,
    duration: '30 min',
    shortDuration: '30 min',
    minutes: 30,
    category: 'hangout',
    group: 'just-ryan',
    location: 'Public Spot',
    image: IMAGES.sceneMeet,
    icon: 'hand',
    desc: 'Half an hour of Ryan IRL. Low commitment, like a free trial that costs 500 rupees.',
    included: [
      '30 minutes of verified Ryan presence',
      'Firm handshake or awkward wave',
      'Instant booking ticket',
    ],
    notIncluded: [
      'Transport or parking fees',
      'Refunds of any kind',
      'Guaranteed punctuality',
    ],
  },
  {
    id: 'cheesecake',
    code: 'QUEST_02 · FOOD',
    name: 'Eat cheesecake with Ryan',
    price: 1000,
    duration: '60 min',
    shortDuration: '1 hr',
    minutes: 60,
    category: 'food',
    group: 'food',
    location: 'Cafe / Spot TBD',
    image: IMAGES.sceneCheesecake,
    icon: 'cake',
    desc: '60 minutes of elite dessert vibes. Plot twist: you still have to buy the cheesecake.',
    included: [
      "Ryan's physical presence",
      'Strong opinions on the café',
      'Instant booking ticket',
    ],
    notIncluded: [
      'Actual cheesecake',
      'Refunds of any kind',
      'Guaranteed punctuality',
    ],
  },
  {
    id: 'food-drinks',
    code: 'QUEST_03 · FOOD',
    name: 'Food + drinks with Ryan',
    price: 1500,
    duration: '90 min',
    shortDuration: '1.5 hr',
    minutes: 90,
    category: 'food',
    group: 'food',
    location: 'Restaurant / Cafe',
    image: IMAGES.cheesecakeQuest,
    icon: 'utensils',
    desc: '90 minutes of eating and judging the menu together. Iced coffee strongly encouraged.',
    included: [
      '90 minutes of menu critique',
      'Decent table conversation',
      'Instant booking ticket',
    ],
    notIncluded: [
      'The actual food or drinks bill',
      'Picking the restaurant in under 20 min',
      'Refunds of any kind',
    ],
  },
  {
    id: 'movie',
    code: 'QUEST_04 · HANGOUT',
    name: 'Watch a movie with Ryan',
    price: 3000,
    duration: '180 min',
    shortDuration: '3 hr',
    minutes: 180,
    category: 'hangout',
    group: 'just-ryan',
    location: 'Cinema / Couch',
    image: IMAGES.sceneMovie,
    icon: 'film',
    desc: '3 hours of cinema plus whispered commentary about plot holes you did not notice.',
    included: [
      'Full-length movie companionship',
      'Live plot-hole commentary',
      'Post-credits rating out of 10',
    ],
    notIncluded: [
      'Movie tickets or popcorn',
      'Complete silence during key scenes',
      'Refunds of any kind',
    ],
  },
  {
    id: 'chef',
    code: 'QUEST_05 · CHEF',
    name: 'Rent Ryan as personal chef',
    price: 6000,
    duration: '180 min',
    shortDuration: '3 hr',
    minutes: 180,
    category: 'food',
    group: 'food',
    location: 'Your Kitchen',
    image: IMAGES.sceneChef,
    icon: 'chef',
    desc: '3 hours of questionable culinary energy. Smoke alarm survival rate is currently 98%.',
    included: [
      '3 hours of enthusiastic cooking',
      'Dramatic plating attempts',
      'Confidence of a Michelin judge',
    ],
    notIncluded: [
      'Groceries & kitchenware',
      'Doing the dishes afterwards',
      'Fire extinguisher coverage',
    ],
  },
  {
    id: 'yapping',
    code: 'QUEST_06 · TALK',
    name: 'Listen to your problems / Unlimited yapping',
    price: 750,
    duration: '60 min',
    shortDuration: '1 hr',
    minutes: 60,
    category: 'brain',
    group: 'just-ryan',
    location: 'Anywhere',
    image: IMAGES.sceneYapping,
    icon: 'message',
    desc: 'Trauma dump or let Ryan yap for an hour straight. Both modes are fully supported.',
    included: [
      'One full hour of active listening',
      'Strategic nodding and validation',
      'Bonus tangent if silence hits 4 seconds',
    ],
    notIncluded: [
      'Licensed therapy credentials',
      'Strict confidentiality (mildly kidding)',
      'Refunds of any kind',
    ],
  },
  {
    id: 'advice',
    code: 'QUEST_07 · ADD-ON',
    name: 'Unsolicited life advice (add-on)',
    price: 250,
    duration: 'Add-on',
    shortDuration: 'Add-on',
    minutes: 0,
    category: 'brain',
    group: 'brain',
    isAddon: true,
    location: 'Bundled with Quest',
    image: IMAGES.ryanPortrait,
    icon: 'brain',
    desc: 'He was going to give it to you anyway, now it is just on the receipt.',
    included: [
      'Firmly delivered hot takes',
      'Zero citations or peer review',
      'Officially listed on your ticket',
    ],
    notIncluded: [
      'Guarantee that it works',
      'Accountability for outcomes',
      'An opt-out button',
    ],
  },
  {
    id: 'study',
    code: 'QUEST_08 · STUDY',
    name: 'Study session',
    price: 1000,
    duration: '90 min',
    shortDuration: '1.5 hr',
    minutes: 90,
    category: 'brain',
    group: 'brain',
    location: 'Library / Cafe',
    image: IMAGES.sceneYapping,
    icon: 'book',
    desc: '90 minutes of pretending to lock in, punctuated by 40 minutes of side quests.',
    included: [
      'Body-doubling accountability vibes',
      'CS explanations on request',
      'Emergency coffee break reminders',
    ],
    notIncluded: [
      'Passing your exam for you',
      'Guaranteed zero phone distractions',
      'Refunds of any kind',
    ],
  },
  {
    id: 'teach',
    code: 'QUEST_09 · RANDOM',
    name: 'Teach you something random',
    price: 500,
    duration: '30 min',
    shortDuration: '30 min',
    minutes: 30,
    category: 'brain',
    group: 'brain',
    location: 'Anywhere',
    image: IMAGES.ryanPortrait,
    icon: 'graduation',
    desc: 'Leave with a weirdly specific CS or trivia fact you will never use again.',
    included: [
      'One niche deep-dive topic',
      'Aggressive hand gestures',
      'Mildly inflated sense of intellect',
    ],
    notIncluded: [
      'Certificate of completion',
      'Practical career utility',
      'Refunds of any kind',
    ],
  },
  {
    id: 'adventure',
    code: 'QUEST_10 · ADVENTURE',
    name: 'Accompany you on an adventure',
    price: 2500,
    duration: '240 min',
    shortDuration: '4 hr',
    minutes: 240,
    category: 'hangout',
    group: 'just-ryan',
    location: 'City-wide',
    image: IMAGES.sceneAdventure,
    icon: 'mountain',
    desc: '4 hours of errands, random detours, and "trust me, I know a shortcut" energy.',
    included: [
      '4 hours of loyal sidekick energy',
      'Questionable route optimization',
      'Moral support for awkward errands',
    ],
    notIncluded: [
      'Fuel, tolls, or snack budget',
      'Reliable GPS navigation',
      'Refunds of any kind',
    ],
  },
];

export const MAIN_QUESTS = SERVICES.filter((s) => !s.isAddon);
export const ADDON_ADVICE = SERVICES.find((s) => s.id === 'advice')!;

export const QUEST_GROUPS: { id: QuestGroupId; title: string }[] = [
  { id: 'just-ryan', title: 'Just Ryan, really' },
  { id: 'food', title: 'Ryan, but with food' },
  { id: 'brain', title: 'Brain & side quests' },
];

export const FEATURED_PRIMARY_ID = 'chef';
export const FEATURED_SECONDARY_IDS = ['cheesecake', 'yapping', 'movie', 'adventure'];

export const KNOWN_BUGS: KnownBug[] = [
  {
    id: '#001',
    title: `"Says 'on my way' while still in bed."`,
    meta: 'severity: high · status: open since 2019',
    variant: 'warm',
  },
  {
    id: '#002',
    title: '"Occasionally requires external motivation to leave the house."',
    meta: 'workaround: bribe with iced coffee',
    variant: 'warm',
  },
  {
    id: '#003',
    title: '"Will explain random CS lore nobody asked about."',
    meta: 'status: closed (rebranded as a feature)',
    variant: 'lavender',
  },
  {
    id: '#004',
    title: '"Cheesecake is never included in the cheesecake quest."',
    meta: 'status: works on my machine',
    variant: 'lavender',
  },
];

export const FAQS: FaqItem[] = [
  { question: 'Does Ryan offer refunds?', answer: 'No.' },
  { question: 'Can Ryan cancel?', answer: 'Unfortunately, yes.' },
  { question: 'Is Ryan emotionally available?', answer: 'Depends on the day.' },
  { question: 'Is cheesecake included?', answer: 'Absolutely not.' },
  { question: 'Can I book Ryan for an entire day?', answer: "That's a concerning amount of Ryan." },
  { question: 'Does Ryan have any qualifications?', answer: 'He has a certificate of self-confidence.' },
  { question: 'Will Ryan actually show up?', answer: "That's the business model, yes." },
  { question: 'Can I negotiate the prices?', answer: 'You can try.' },
  { question: 'Is Ryan good at giving advice?', answer: 'He gives it regardless.' },
  { question: 'Can I book multiple services?', answer: 'You clearly enjoy his company.' },
  { question: 'What if Ryan is busy?', answer: 'Find another hobby.' },
  { question: 'Is this a legitimate business?', answer: 'We prefer not to answer that.' },
];

export const CHARACTER_ATTRIBUTES = [
  { label: 'CLASS', value: 'Professional yapper' },
  { label: 'SPECIAL SKILL', value: 'Teaching things nobody asked about' },
  { label: 'WEAKNESS', value: 'Leaving the house' },
  { label: 'QUALIFICATION', value: 'Self-certified' },
  { label: 'AVAILABILITY', value: 'Limited, allegedly' },
];

export interface StatBarItem {
  label: string;
  displayValue: string;
  percent: number;
  colorClass: string;
  isUnknown?: boolean;
}

export const HOME_STATS: StatBarItem[] = [
  { label: 'CAFFEINE DEPENDENCY', displayValue: '92/100', percent: 92, colorClass: 'bg-light-primary' },
  { label: 'PUNCTUALITY', displayValue: '41/100', percent: 41, colorClass: 'bg-light-tertiary-container' },
  { label: 'UNSOLICITED ADVICE', displayValue: '99/100', percent: 99, colorClass: 'bg-light-secondary' },
];

export const PROFILE_STATS: StatBarItem[] = [
  { label: 'RIZZ', displayValue: '0', percent: 0, colorClass: 'bg-light-secondary' },
  { label: 'AURA', displayValue: '-∞', percent: 0, colorClass: 'bg-lavender-ink' },
  { label: 'YAPPING', displayValue: '100', percent: 100, colorClass: 'bg-coral-pop' },
  { label: 'SOCIAL BATTERY', displayValue: '12', percent: 12, colorClass: 'bg-butter-gold' },
  { label: 'ACADEMIC WEAPON', displayValue: '92', percent: 92, colorClass: 'bg-lavender-ink' },
  { label: 'PROCRASTINATION', displayValue: 'MAX', percent: 100, colorClass: 'bg-light-primary' },
  { label: 'CHEESECAKE ENTHUSIASM', displayValue: '100', percent: 100, colorClass: 'bg-light-secondary' },
  { label: 'LEAVING THE HOUSE', displayValue: '3', percent: 3, colorClass: 'bg-light-error' },
  { label: 'UNSOLICITED ADVICE', displayValue: '99', percent: 99, colorClass: 'bg-light-secondary' },
  { label: 'FINANCIAL MANAGEMENT', displayValue: '???', percent: 60, colorClass: 'bg-lavender-soft', isUnknown: true },
];

export const LOADOUT_ITEMS = [
  {
    icon: 'shirt' as const,
    iconColor: 'text-light-primary',
    title: 'Maroon Cap & Glasses',
    subtitle: '+100 Recognition, -0 Ego',
  },
  {
    icon: 'battery' as const,
    iconColor: 'text-light-error',
    title: '1% Phone',
    subtitle: 'Reply Speed: Unpredictable',
  },
  {
    icon: 'folder' as const,
    iconColor: 'text-lavender-ink',
    title: 'Meme Stash',
    subtitle: 'Daily WhatsApp Arsenal',
  },
];

export const ACHIEVEMENTS = [
  {
    title: 'Survived CS Degree',
    desc: 'Debugged code at 3am powered exclusively by iced coffee and panic.',
    badge: 'UNLOCKED',
  },
  {
    title: 'MasterChef Illusion',
    desc: 'Maintained a 98% smoke alarm survival rate across 2026.',
    badge: 'RARE',
  },
  {
    title: 'Zero Refunds Issued',
    desc: 'Unbroken streak since the very first booking attempt.',
    badge: 'MYTHIC',
  },
  {
    title: 'Cheesecake Critic',
    desc: 'Has rated 14 crust-to-filling ratios with zero culinary credentials.',
    badge: 'EPIC',
  },
];

export const BOOKING_DATES: BookingDateOption[] = [
  {
    id: '2027-01-02',
    dayShort: 'SAT',
    label: 'Sat, Jan 2',
    isoDate: '2027-01-02',
    monthLabel: 'Jan 2',
    slots: [
      { time: '11:00 AM PKT', shortTime: '11:00 AM', hour24: 11, minute: 0, booked: true },
      { time: '2:00 PM PKT', shortTime: '2:00 PM', hour24: 14, minute: 0 },
      { time: '4:30 PM PKT', shortTime: '4:30 PM', hour24: 16, minute: 30 },
      { time: '7:00 PM PKT', shortTime: '7:00 PM', hour24: 19, minute: 0 },
      { time: '9:30 PM PKT', shortTime: '9:30 PM', hour24: 21, minute: 30 },
    ],
  },
  {
    id: '2027-01-03',
    dayShort: 'SUN',
    label: 'Sun, Jan 3',
    isoDate: '2027-01-03',
    monthLabel: 'Jan 3',
    slots: [
      { time: '12:00 PM PKT', shortTime: '12:00 PM', hour24: 12, minute: 0 },
      { time: '3:00 PM PKT', shortTime: '3:00 PM', hour24: 15, minute: 0 },
      { time: '5:30 PM PKT', shortTime: '5:30 PM', hour24: 17, minute: 30 },
      { time: '8:30 PM PKT', shortTime: '8:30 PM', hour24: 20, minute: 30 },
    ],
  },
  {
    id: '2027-01-04',
    dayShort: 'MON',
    label: 'Mon, Jan 4',
    isoDate: '2027-01-04',
    monthLabel: 'Jan 4',
    disabled: true,
    disabledReason: 'Asleep',
    slots: [],
  },
  {
    id: '2027-01-05',
    dayShort: 'TUE',
    label: 'Tue, Jan 5',
    isoDate: '2027-01-05',
    monthLabel: 'Jan 5',
    slots: [
      { time: '4:00 PM PKT', shortTime: '4:00 PM', hour24: 16, minute: 0 },
      { time: '7:00 PM PKT', shortTime: '7:00 PM', hour24: 19, minute: 0 },
    ],
  },
  {
    id: '2027-01-08',
    dayShort: 'FRI',
    label: 'Fri, Jan 8',
    isoDate: '2027-01-08',
    monthLabel: 'Jan 8',
    slots: [
      { time: '3:00 PM PKT', shortTime: '3:00 PM', hour24: 15, minute: 0 },
      { time: '6:00 PM PKT', shortTime: '6:00 PM', hour24: 18, minute: 0 },
      { time: '9:00 PM PKT', shortTime: '9:00 PM', hour24: 21, minute: 0 },
    ],
  },
  {
    id: '2027-01-09',
    dayShort: 'SAT',
    label: 'Sat, Jan 9',
    isoDate: '2027-01-09',
    monthLabel: 'Jan 9',
    slots: [
      { time: '1:30 PM PKT', shortTime: '1:30 PM', hour24: 13, minute: 30 },
      { time: '4:30 PM PKT', shortTime: '4:30 PM', hour24: 16, minute: 30 },
      { time: '7:30 PM PKT', shortTime: '7:30 PM', hour24: 19, minute: 30 },
      { time: '10:00 PM PKT', shortTime: '10:00 PM', hour24: 22, minute: 0 },
    ],
  },
  {
    id: '2027-01-10',
    dayShort: 'SUN',
    label: 'Sun, Jan 10',
    isoDate: '2027-01-10',
    monthLabel: 'Jan 10',
    slots: [
      { time: '2:00 PM PKT', shortTime: '2:00 PM', hour24: 14, minute: 0 },
      { time: '5:00 PM PKT', shortTime: '5:00 PM', hour24: 17, minute: 0 },
    ],
  },
  {
    id: '2027-01-11',
    dayShort: 'MON',
    label: 'Mon, Jan 11',
    isoDate: '2027-01-11',
    monthLabel: 'Jan 11',
    disabled: true,
    disabledReason: 'Debugging',
    slots: [],
  },
];

export const RYAN_WHATSAPP_NUMBER = '923001234567';

export function formatPKR(amount: number): string {
  return 'PKR ' + amount.toLocaleString('en-US');
}

export function generateTicketCode(): string {
  const num = Math.floor(100 + Math.random() * 900);
  return `#RYN-2027-${num}`;
}

export function buildWhatsAppUrl(message: string, phoneNumber?: string): string {
  const cleaned = (phoneNumber || RYAN_WHATSAPP_NUMBER).replace(/[^\d]/g, '');
  return `https://wa.me/${cleaned || RYAN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatBookingWhatsAppMessage(booking: BookingRecord): string {
  const questsList = booking.items
    .map((item) => `• ${item.name} (${formatPKR(item.price)})`)
    .join('\n');
  return [
    `Hey Ryan! I just booked you via Rent Ryan 2027`,
    `Ticket: ${booking.ticketCode}`,
    `Guest: ${booking.guestName}`,
    `When: ${booking.dateLabel} · ${booking.timeSlot}`,
    `Spot: ${booking.location}`,
    `Quests:\n${questsList}`,
    `Provisional Total: ${formatPKR(booking.totalPrice)}`,
    booking.notes ? `Notes: ${booking.notes}` : '',
    `(Yes, I understand cheesecake is not included and there are zero refunds.)`,
  ]
    .filter(Boolean)
    .join('\n');
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function downloadBookingIcs(booking: BookingRecord): void {
  const [year, month, day] = booking.isoDate.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, day, booking.timeHour24 - 5, booking.timeMinute, 0));
  const durationMins = Math.max(booking.totalMinutes || 60, 30);
  const end = new Date(start.getTime() + durationMins * 60000);

  const fmt = (d: Date) =>
    `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}00Z`;

  const questNames = booking.items.map((i) => i.name).join(', ');
  const description = [
    `Ticket: ${booking.ticketCode}`,
    `Guest: ${booking.guestName}`,
    `Quests: ${questNames}`,
    `Provisional Total: ${formatPKR(booking.totalPrice)}`,
    booking.notes ? `Notes: ${booking.notes}` : '',
    'Zero refunds. Cheesecake still not included.',
  ]
    .filter(Boolean)
    .join('\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rent Ryan 2027//Booking Ticket//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@rentryan2027`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Rent Ryan 2027 — ${booking.items[0]?.name || 'Quest Session'}`,
    `LOCATION:${booking.location}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rent-ryan-${booking.ticketCode.replace('#', '').toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
