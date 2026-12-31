'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Backpack, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { IMAGES } from '@/lib/data';
import { useBooking } from '@/lib/store';

interface AppHeaderProps {
  variant?: 'default' | 'booking' | 'minimal';
}

export function AppHeader({ variant = 'default' }: AppHeaderProps) {
  const pathname = usePathname();
  const { selectedIds, openDrawer } = useBooking();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (variant === 'booking') {
    return (
      <header className="sticky top-0 z-30 border-b-2 border-light-on-surface bg-light-surface">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-4">
          <Link
            href="/#quests"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Quests</span>
          </Link>

          <Link href="/" className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <Image
              src={IMAGES.faviconR}
              alt="Rent Ryan 2027 icon"
              width={36}
              height={36}
              className="w-9 h-9 object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
            <span className="hidden sm:inline font-headline text-title-lg text-light-on-surface">
              Guest Checkout
            </span>
          </Link>

          <span className="px-3 py-1 rounded-full border border-light-on-surface bg-lavender-soft text-lavender-ink font-mono text-mono-sm whitespace-nowrap shrink-0 hidden xs:inline-block">
            No Signup Needed
          </span>
        </div>
      </header>
    );
  }

  if (variant === 'minimal') {
    return (
      <header className="sticky top-0 z-30 border-b-2 border-light-on-surface bg-light-surface no-print">
        <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <Image
              src={IMAGES.faviconR}
              alt="Rent Ryan 2027 icon"
              width={38}
              height={38}
              className="w-9 h-9 object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
            <span className="font-headline text-title-lg text-light-on-surface">
              Rent Ryan 2027
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container whitespace-nowrap shrink-0"
          >
            Back to Home
          </Link>
        </div>
      </header>
    );
  }

  const isHome = pathname === '/';
  const isQuests = pathname.startsWith('/quests');
  const isProfile = pathname.startsWith('/profile');

  const navLinks = [
    { href: '/', label: 'Home', active: isHome },
    { href: '/quests', label: 'Quests', active: isQuests },
    { href: '/profile', label: 'Bio & Stats', active: isProfile },
    { href: '/#faq', label: 'FAQ', active: false },
  ];

  return (
    <header className="sticky top-0 z-30 border-b-2 border-light-on-surface bg-light-surface">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg h-[70px] flex items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="Rent Ryan 2027 home"
          className="flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded whitespace-nowrap shrink-0"
        >
          <Image
            src={IMAGES.logoRentRyan}
            alt="Rent Ryan 2027"
            width={180}
            height={100}
            priority
            className="h-12 md:h-[54px] w-auto object-contain"
            referrerPolicy="no-referrer"
          />
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={link.active ? 'page' : undefined}
              className={`font-label text-label-lg transition-colors whitespace-nowrap shrink-0 ${
                link.active
                  ? 'text-light-primary underline underline-offset-4 decoration-2'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full border-2 border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-md whitespace-nowrap hover:bg-light-surface-variant transition-colors cursor-pointer"
          >
            <Backpack className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Inventory (<span className="tabular-nums">{selectedIds.length}</span>)
            </span>
          </button>

          <button
            type="button"
            onClick={openDrawer}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-md retro-shadow retro-press hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Ryan
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border-2 border-light-on-surface bg-light-surface-container-lowest hover:bg-light-tertiary-container cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t-2 border-light-on-surface bg-light-surface-container-low px-gutter-md py-4">
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`font-label text-label-lg py-1 ${
                  link.active ? 'text-light-primary underline underline-offset-4' : 'text-light-on-surface'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openDrawer();
              }}
              className="mt-2 inline-flex items-center justify-center px-4 py-2.5 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-md retro-shadow cursor-pointer"
            >
              Book Ryan
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
