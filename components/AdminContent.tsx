'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import {
  IMAGES,
  formatPKR,
} from '@/lib/data';
import { SafeImage } from '@/components/SafeImage';

interface AdminBookingItem {
  bookingReference: string;
  guestName: string;
  whatsapp: string;
  email: string | null;
  location: string | null;
  notes: string | null;
  services: Array<{
    id: string;
    name: string;
    price: number;
    duration: number;
    isAddon?: boolean;
  }>;
  bookingDate: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  startTimeLabel: string;
  endTimeLabel: string;
  totalPrice: number;
  totalDuration: number;
  status: 'confirmed';
  createdAt: string | null;
  whatsappLink: string;
  emailLink: string | null;
}

type FilterTab = 'upcoming' | 'past' | 'all';

export function AdminContent() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [upcoming, setUpcoming] = useState<AdminBookingItem[]>([]);
  const [past, setPast] = useState<AdminBookingItem[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>('upcoming');

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/bookings', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (res.status === 401) {
        setUnlocked(false);
        return false;
      }
      const data = (await res.json()) as {
        upcoming?: AdminBookingItem[];
        past?: AdminBookingItem[];
        error?: string;
      };
      if (!res.ok) {
        setLoadError(data.error || 'Failed to load bookings.');
        setUnlocked(true);
        return true;
      }
      setUpcoming(Array.isArray(data.upcoming) ? data.upcoming : []);
      setPast(Array.isArray(data.past) ? data.past : []);
      setUnlocked(true);
      return true;
    } catch {
      setLoadError('Network error while fetching bookings.');
      return false;
    } finally {
      setLoadingBookings(false);
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void fetchBookings();
    });
    return () => {
      active = false;
    };
  }, [fetchBookings]);

  const allBookings = useMemo(() => [...upcoming, ...past], [upcoming, past]);

  const stats = useMemo(() => {
    const revenue = allBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    return {
      total: allBookings.length,
      upcoming: upcoming.length,
      past: past.length,
      revenue,
    };
  }, [allBookings, upcoming, past]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'upcoming') return upcoming;
    if (activeTab === 'past') return past;
    return allBookings;
  }, [activeTab, upcoming, past, allBookings]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || 'Wrong passcode. Ryan is squinting suspiciously at you.');
        return;
      }
      setPassword('');
      await fetchBookings();
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } finally {
      setUnlocked(false);
      setUpcoming([]);
      setPast([]);
      setPassword('');
      setAuthError(null);
      setLoadError(null);
    }
  };

  if (checkingSession) {
    return (
      <main className="dot-grid-bg py-20">
        <div className="max-w-md mx-auto px-gutter-md text-center flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-light-primary" aria-hidden="true" />
          <p className="font-mono text-mono-sm text-light-on-surface-variant">
            Checking admin session...
          </p>
        </div>
      </main>
    );
  }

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

              {authError && (
                <p className="font-body text-body-sm text-light-error" role="alert">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-70"
              >
                {loggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Unlock Dashboard</span>
                )}
              </button>
            </form>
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
              Admin Console · Firestore
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-surface">
              Bookings Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={loadingBookings}
              onClick={fetchBookings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 shrink-0 ${loadingBookings ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Lock Console</span>
            </button>
          </div>
        </div>

        {loadError && (
          <div
            role="alert"
            className="p-4 rounded border-2 border-light-error bg-light-error-container text-light-on-error-container font-body text-body-sm"
          >
            {loadError}
          </div>
        )}

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'TOTAL BOOKINGS', value: String(stats.total) },
            { label: 'UPCOMING', value: String(stats.upcoming) },
            { label: 'PAST', value: String(stats.past) },
            { label: 'TOTAL VALUE', value: formatPKR(stats.revenue) },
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
              { value: 'upcoming', label: `Upcoming (${upcoming.length})` },
              { value: 'past', label: `Past (${past.length})` },
              { value: 'all', label: `All (${allBookings.length})` },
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
        {loadingBookings && filteredBookings.length === 0 ? (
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
                No {activeTab === 'all' ? '' : `${activeTab} `}bookings yet
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
                Confirmed bookings from the live booking flow appear here automatically.
              </p>
            </div>
            <Link
              href="/booking"
              className="px-5 py-2.5 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-md retro-shadow retro-press hover:bg-light-primary-container transition-colors"
            >
              Open Booking Page
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredBookings.map((booking) => (
              <article
                key={booking.bookingReference}
                className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-5 md:p-6 retro-card-shadow flex flex-col gap-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b-2 border-light-outline-variant">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-mono-md text-light-primary tabular-nums font-semibold">
                      {booking.bookingReference}
                    </span>
                    <span className="font-title text-title-lg text-light-on-surface">
                      {booking.guestName}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full border border-light-on-surface font-mono text-mono-sm uppercase bg-light-tertiary-container text-light-on-tertiary-container">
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
                      DATE &amp; TIME
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {booking.dateLabel} · {booking.startTimeLabel}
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
                    <span className="text-light-on-surface">{booking.location || 'TBD'}</span>
                  </div>
                  <div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant block">
                      QUESTS ({booking.services.length})
                    </span>
                    <span className="text-light-on-surface">
                      {booking.services.map((i) => i.name).join(', ')}
                    </span>
                  </div>
                </div>

                {booking.notes && (
                  <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low px-3.5 py-2 rounded border border-light-outline-variant">
                    Note: {booking.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <a
                    href={booking.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border-2 border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Message Guest on WhatsApp</span>
                  </a>

                  {booking.emailLink && (
                    <a
                      href={booking.emailLink}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-sm hover:bg-light-tertiary-container transition-colors whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Email Guest</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
