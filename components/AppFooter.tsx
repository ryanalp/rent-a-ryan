import Image from 'next/image';
import Link from 'next/link';
import { IMAGES } from '@/lib/data';

export function AppFooter() {
  return (
    <footer className="border-t-2 border-light-on-surface bg-light-surface-container py-8 no-print">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Image
            src={IMAGES.faviconR}
            alt="Rent Ryan 2027"
            width={28}
            height={28}
            className="w-7 h-7 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <p className="font-mono text-mono-sm text-light-on-surface-variant text-center sm:text-left">
            Built at 2am by Ryan. Hosted on hopes &amp; prayers.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link
            href="/#quests"
            className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            Quests
          </Link>
          <Link
            href="/quests"
            className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            All Quests
          </Link>
          <Link
            href="/profile"
            className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            Bio &amp; Stats
          </Link>
          <Link
            href="/#faq"
            className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            FAQ
          </Link>
          <Link
            href="/admin"
            className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap"
          >
            admin_login
          </Link>
        </div>
      </div>
    </footer>
  );
}
