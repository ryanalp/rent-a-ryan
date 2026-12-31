'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  CalendarPlus,
  Check,
  Copy,
  MessageCircle,
  Printer,
  Ticket,
} from 'lucide-react';
import {
  IMAGES,
  buildWhatsAppUrl,
  downloadBookingIcs,
  formatBookingWhatsAppMessage,
  formatPKR,
} from '@/lib/data';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

export function ConfirmationContent() {
  const { hydrated, latestBooking, showToast } = useBooking();
  const [copied, setCopied] = useState(false);

  if (!hydrated) {
    return (
      <main className="dot-grid-bg py-16">
        <div className="max-w-2xl mx-auto px-gutter-md md:px-gutter-lg text-center">
          <p className="font-mono text-mono-md text-light-on-surface-variant">
            Printing your ticket...
          </p>
        </div>
      </main>
    );
  }

  if (!latestBooking) {
    return (
      <main className="dot-grid-bg py-14 md:py-20">
        <div className="max-w-xl mx-auto px-gutter-md md:px-gutter-lg">
          <div className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-8 retro-card-shadow flex flex-col items-center text-center gap-5">
            <SafeImage
              src={IMAGES.stickerSideEye}
              alt="Skeptical side-eye sticker"
              containerClassName="relative w-24 h-24 rounded-lg border-2 border-light-on-surface bg-light-surface-container-low overflow-hidden"
              className="object-contain p-1"
              sizes="96px"
            />
            <div className="flex flex-col gap-2">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                No Ticket Found Yet
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                You haven&apos;t locked in a slot yet. Pick a quest and claim your official ticket.
              </p>
            </div>
            <Link
              href="/booking"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors"
            >
              <Ticket className="w-5 h-5" aria-hidden="true" />
              <span>Book Ryan Now</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const whatsAppMsg = formatBookingWhatsAppMessage(latestBooking);
  const whatsAppUrl = buildWhatsAppUrl(whatsAppMsg);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsAppMsg);
      setCopied(true);
      showToast('Ticket details copied to clipboard!', 'secondary');
      setTimeout(() => setCopied(false), 2400);
    } catch {
      showToast('Could not copy automatically. Use WhatsApp handoff instead.');
    }
  };

  return (
    <main className="dot-grid-bg py-10 md:py-14">
      <div className="max-w-2xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-6">
        <motion.article
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28 }}
          className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest retro-card-shadow overflow-hidden"
        >
          {/* Top Ticket Banner */}
          <div className="bg-light-tertiary-container border-b-2 border-light-on-surface px-6 py-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <SafeImage
              src={IMAGES.stickerPrincess}
              alt="Celebrating royal character sticker"
              containerClassName="relative w-20 h-20 rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden retro-shadow shrink-0"
              className="object-contain p-1"
              priority
              sizes="80px"
            />
            <div className="flex flex-col gap-1">
              <span className="inline-block w-fit mx-auto sm:mx-0 px-2.5 py-0.5 rounded-full border border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm">
                BOOKING CONFIRMED
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-tertiary-container">
                Congratulations. Ryan has been booked.
              </h1>
            </div>
          </div>

          {/* Ticket Body */}
          <div className="p-6 md:p-8 flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded border-2 border-light-on-surface bg-light-surface-container-low">
              <div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  TICKET ID
                </span>
                <p className="font-mono text-mono-md text-light-primary tabular-nums">
                  {latestBooking.ticketCode}
                </p>
              </div>
              <div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">GUEST</span>
                <p className="font-title text-title-md text-light-on-surface">
                  {latestBooking.guestName}
                </p>
              </div>
              <div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  DATE &amp; TIME (PKT)
                </span>
                <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {latestBooking.dateLabel} · {latestBooking.timeSlot}
                </p>
              </div>
              <div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">SPOT</span>
                <p className="font-body text-body-sm text-light-on-surface">
                  {latestBooking.location}
                </p>
              </div>
              <div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  WHATSAPP
                </span>
                <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {latestBooking.whatsapp}
                </p>
              </div>
              <div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  STATUS
                </span>
                <p className="font-mono text-mono-sm text-light-secondary uppercase">
                  {latestBooking.status}
                </p>
              </div>
            </div>

            {latestBooking.notes && (
              <div className="p-3.5 rounded border border-light-outline-variant bg-light-surface-container-low">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  CHAOS NOTES
                </span>
                <p className="font-body text-body-sm text-light-on-surface mt-1">
                  {latestBooking.notes}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                QUESTS LOCKED IN
              </span>
              <div className="rounded border border-light-on-surface bg-light-surface-container-low divide-y divide-light-outline-variant">
                {latestBooking.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block truncate">
                        {item.name}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {item.duration}
                      </span>
                    </div>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                      {formatPKR(item.price)}
                    </span>
                  </div>
                ))}
                <div className="p-3.5 flex items-center justify-between bg-light-surface-container">
                  <span className="font-title text-title-md text-light-on-surface">
                    Total (Settle IRL)
                  </span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    {formatPKR(latestBooking.totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 pt-2 no-print">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded border-2 border-light-on-surface bg-light-secondary text-light-on-secondary font-label text-label-lg retro-shadow retro-press hover:opacity-95 transition-opacity"
              >
                <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Send Ticket to Ryan on WhatsApp</span>
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    downloadBookingIcs(latestBooking);
                    showToast('Calendar invite (.ics) downloaded!', 'secondary');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded border-2 border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-tertiary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Add to Calendar</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded border-2 border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-tertiary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied!' : 'Copy Details'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded border-2 border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-tertiary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Print Ticket</span>
                </button>
              </div>

              <Link
                href="/#quests"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border-2 border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-tertiary-container transition-colors"
              >
                <span>Book Another Quest</span>
              </Link>
            </div>

            <p className="font-mono text-mono-sm text-light-on-surface-variant text-center border-t border-light-outline-variant pt-4">
              Zero refunds. Cheesecake still not included. Ryan will reply once his phone is above
              1%.
            </p>
          </div>
        </motion.article>
      </div>
    </main>
  );
}
