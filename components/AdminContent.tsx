'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Lock,
  LogOut,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import {
  BookingStatus,
  IMAGES,
  buildWhatsAppUrl,
  formatPKR,
} from '@/lib/data';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

const ADMIN_PASSCODE = 'ryan2027';

type FilterTab = 'all' | BookingStatus;

export function AdminContent() {
  const { hydrated, bookings, updateBookingStatus, deleteBooking } = useBooking();
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed').length;
    const completed = bookings.filter((b) => b.status === 'completed').length;
    const revenue = bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.totalPrice, 0);
    return { total: bookings.length, confirmed, completed, revenue };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'all') return bookings;
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === ADMIN_PASSCODE) {
      setUnlocked(true);
      setError(null);
    } else {
      setError('Wrong passcode. Ryan is squinting suspiciously at you.');
    }
  };

  if (!unlocked) {
    return (
      <main className="dot-grid-bg py-14 md:py-20">
        <div className="max-w-md mx-auto px-gutter-md md:px-gutter-lg">
          <div className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 md:p-8 retro-card-shadow flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded border-2 border-light-on-surface bg-light-tertiary-container flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-light-on-tertiary-container" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h1 className="font-headline text-headline-md text-light-on-surface">
                    Ryan Admin HQ
                  </h1>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">
                    Restricted · Bookings Console
                  </p>
                </div>
              </div>
              <SafeImage
                src={IMAGES.stickerSweaty}
                alt="Sweaty stressed sketch sticker"
                containerClassName="relative w-12 h-12 rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden rotate-3 retro-shadow shrink-0"
                className="object-contain p-0.5"
                sizes="48px"
              />
            </div>

            <form onSubmit={handleUnlock} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Admin Passcode
                </span>
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="Enter passcode..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              {error && (
                <p className="font-body text-body-sm text-light-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <span>Unlock Dashboard</span>
              </button>
            </form>

            <p className="font-mono text-mono-sm text-light-on-surface-variant border-t border-light-outline-variant pt-4">
              Local preview passcode: <span className="text-light-on-surface">ryan2027</span>
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="dot-grid-bg py-10 md:py-12">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full border border-light-on-surface bg-lavender-soft text-lavender-ink font-mono text-mono-sm mb-2">
              Admin Console · Local Storage
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-surface">
              Bookings Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setUnlocked(false);
              setPassword('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container transition-colors cursor-pointer w-fit whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Lock Console</span>
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'TOTAL BOOKINGS', value: String(stats.total) },
            { label: 'UPCOMING CONFIRMED', value: String(stats.confirmed) },
            { label: 'COMPLETED', value: String(stats.completed) },
            { label: 'PROVISIONAL VALUE', value: formatPKR(stats.revenue) },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest p-5 retro-card-shadow flex flex-col gap-1"
            >
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {kpi.label}
              </span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                {kpi.value}
              </span>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter bookings">
          {(
            [
              { value: 'all', label: `All (${bookings.length})` },
              {
                value: 'confirmed',
                label: `Upcoming (${bookings.filter((b) => b.status === 'confirmed').length})`,
              },
              {
                value: 'completed',
                label: `Completed (${bookings.filter((b) => b.status === 'completed').length})`,
              },
              {
                value: 'cancelled',
                label: `Cancelled (${bookings.filter((b) => b.status === 'cancelled').length})`,
              },
            ] as { value: FilterTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`px-3.5 py-1.5 rounded-full border-2 border-light-on-surface font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.value
                  ? 'bg-light-on-surface text-light-surface'
                  : 'bg-light-surface-container-lowest text-light-on-surface hover:bg-light-tertiary-container'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {!hydrated ? (
          <p className="font-mono text-mono-sm text-light-on-surface-variant">Loading bookings...</p>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-10 retro-card-shadow flex flex-col items-center text-center gap-4">
            <SafeImage
              src={IMAGES.stickerDogBlep}
              alt="Goofy dog sticker"
              containerClassName="relative w-20 h-20 rounded-lg border-2 border-light-on-surface bg-light-surface-container-low overflow-hidden"
              className="object-contain p-1"
              sizes="80px"
            />
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                No bookings here yet
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
                Bookings created through the checkout flow appear here automatically so Ryan can
                manage slots and message guests on WhatsApp.
              </p>
            </div>
            <Link
              href="/booking"
              className="px-5 py-2.5 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-md retro-shadow retro-press hover:bg-light-primary-container transition-colors"
            >
              Create Test Booking
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredBookings.map((booking) => {
              const guestReplyUrl = buildWhatsAppUrl(
                `Hey ${booking.guestName}! Confirming your Rent Ryan 2027 ticket ${booking.ticketCode} for ${booking.dateLabel} at ${booking.timeSlot} (${booking.location}).`,
                booking.whatsapp
              );
              return (
                <article
                  key={booking.id}
                  className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-5 md:p-6 retro-card-shadow flex flex-col gap-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b-2 border-light-outline-variant">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-mono-md text-light-primary tabular-nums font-semibold">
                        {booking.ticketCode}
                      </span>
                      <span className="font-title text-title-lg text-light-on-surface">
                        {booking.guestName}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border border-light-on-surface font-mono text-mono-sm uppercase ${
                          booking.status === 'confirmed'
                            ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                            : booking.status === 'completed'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-error-container text-light-on-error-container'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <span className="font-headline text-headline-md text-light-primary tabular-nums shrink-0">
                      {formatPKR(booking.totalPrice)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-body-sm">
                    <div>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant block">
                        DATE &amp; TIME (PKT)
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {booking.dateLabel} · {booking.timeSlot}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant block">
                        WHATSAPP
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {booking.whatsapp}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant block">
                        LOCATION
                      </span>
                      <span className="text-light-on-surface">{booking.location}</span>
                    </div>
                    <div>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant block">
                        QUESTS ({booking.items.length})
                      </span>
                      <span className="text-light-on-surface">
                        {booking.items.map((i) => i.name).join(', ')}
                      </span>
                    </div>
                  </div>

                  {booking.notes && (
                    <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low px-3.5 py-2 rounded border border-light-outline-variant">
                      Note: {booking.notes}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={guestReplyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border-2 border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Message on WhatsApp</span>
                      </a>

                      {booking.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(booking.id, 'completed')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-sm hover:bg-light-secondary-container transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Mark Completed</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${booking.ticketCode}`}
                        value={booking.status}
                        onChange={(e) =>
                          updateBookingStatus(booking.id, e.target.value as BookingStatus)
                        }
                        className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-2.5 py-1.5 font-mono text-mono-sm focus:outline-none"
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteBooking(booking.id)}
                        aria-label={`Delete ${booking.ticketCode}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded border-2 border-light-on-surface bg-light-surface-container-lowest hover:bg-light-error-container text-light-on-surface transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
