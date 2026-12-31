import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Pixelify_Sans, Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import './globals.css';
import { BookingProvider } from '@/lib/store';
import { InventoryDrawer } from '@/components/InventoryDrawer';
import { ReactionToast } from '@/components/ReactionToast';
import { StickerPopOverlay } from '@/components/StickerPopOverlay';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-pixelify-sans',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const redHatMono = Red_Hat_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-red-hat-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rent Ryan 2027 — Your Favourite Person, Now Available for Booking',
  description:
    'Your favourite person, now available for booking. Pick quests, lock in a time slot in PKT, and get an instant confirmation ticket.',
  openGraph: {
    title: 'Rent Ryan 2027',
    description:
      'Your favourite person, now available for booking. Pick quests, lock in a time slot in PKT, and get an instant confirmation ticket.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rent Ryan 2027',
    description:
      'Your favourite person, now available for booking. Pick quests, lock in a time slot in PKT, and get an instant confirmation ticket.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable} ${redHatMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-tertiary-container selection:text-light-on-tertiary-container"
      >
        <BookingProvider>
          {children}
          <InventoryDrawer />
          <ReactionToast />
          <StickerPopOverlay />
        </BookingProvider>
        <Analytics />
      </body>
    </html>
  );
}
