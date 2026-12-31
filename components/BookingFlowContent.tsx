'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  Plus,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import {
  BookingRecord,
  IMAGES,
  formatPKR,
} from '@/lib/data';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

interface AvailableSlotDTO {
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  shortLabel: string;
  label: string;
}

interface AvailabilityResponse {
  date: string;
  timezone: string;
  timezoneAbbr: string;
  duration: number;
  available: boolean;
  reason: string | null;
  slots: AvailableSlotDTO[];
}

function getTodayDateInPKT(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function buildQuickDates(startIso: string, count = 8) {
  const [y, m, d] = startIso.split('-').map(Number);
  const out: { iso: string; dayShort: string; monthLabel: string; label: string }[] = [];
  for (let i = 0; i < count; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i, 12, 0, 0));
    const iso = dt.toISOString().slice(0, 10);
    const dayShort = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      timeZone: 'UTC',
    })
      .format(dt)
      .toUpperCase();
    const monthLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
    const label = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
    out.push({ iso, dayShort, monthLabel, label });
  }
  return out;
}

export function BookingFlowContent() {
  const router = useRouter();
  const {
    hydrated,
    services,
    addonAdvice,
    selectedIds,
    addQuest,
    removeQuest,
    clearInventory,
    setLatestBooking,
    showToast,
  } = useBooking();

  const todayIso = useMemo(() => getTodayDateInPKT(), []);
  const quickDates = useMemo(() => buildQuickDates(todayIso, 8), [todayIso]);

  const [selectedDateIso, setSelectedDateIso] = useState(todayIso);
  const [selectedStartTime, setSelectedStartTime] = useState('');
  const [slots, setSlots] = useState<AvailableSlotDTO[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [availabilityReason, setAvailabilityReason] = useState<string | null>(null);
  const [tzLabel, setTzLabel] = useState('PKT');

  const [guestName, setGuestName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const idempotencyKeyRef = useRef<string | null>(null);

  const effectiveSelectedItems = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const mainQuestsQuick = useMemo(
    () => services.filter((s) => !s.isAddon).slice(0, 3),
    [services]
  );

  const totalPrice = useMemo(
    () => effectiveSelectedItems.reduce((sum, item) => sum + item.price, 0),
    [effectiveSelectedItems]
  );

  const totalMinutes = useMemo(
    () => effectiveSelectedItems.reduce((sum, item) => sum + item.minutes, 0),
    [effectiveSelectedItems]
  );

  const hasAdviceAddon = addonAdvice ? selectedIds.includes(addonAdvice.id) : false;

  const currentSlot = useMemo(
    () => slots.find((s) => s.startTime === selectedStartTime) || null,
    [slots, selectedStartTime]
  );

  const selectedDateDisplay = useMemo(() => {
    const match = quickDates.find((d) => d.iso === selectedDateIso);
    if (match) return match.label;
    const [y, m, d] = selectedDateIso.split('-').map(Number);
    if (!y || !m || !d) return selectedDateIso;
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
  }, [quickDates, selectedDateIso]);

  const fetchAvailability = useCallback(async (dateIso: string, durationMins: number) => {
    if (!dateIso || durationMins <= 0) {
      setSlots([]);
      setAvailabilityError(null);
      setAvailabilityReason(null);
      return;
    }

    setAvailabilityLoading(true);
    setAvailabilityError(null);
    setAvailabilityReason(null);

    try {
      const res = await fetch(
        `/api/availability?date=${encodeURIComponent(dateIso)}&duration=${encodeURIComponent(
          String(durationMins)
        )}`,
        { cache: 'no-store' }
      );
      const data = (await res.json()) as AvailabilityResponse & { error?: string };

      if (!res.ok) {
        setSlots([]);
        setSelectedStartTime('');
        setAvailabilityError(data.error || 'Could not load availability for this date.');
        return;
      }

      const nextSlots = Array.isArray(data.slots) ? data.slots : [];
      setSlots(nextSlots);
      setTzLabel(data.timezoneAbbr || 'PKT');
      setAvailabilityReason(data.available ? null : data.reason || 'No open slots on this date.');
      setSelectedStartTime((prev) =>
        nextSlots.some((s) => s.startTime === prev) ? prev : nextSlots[0]?.startTime || ''
      );
    } catch {
      setSlots([]);
      setSelectedStartTime('');
      setAvailabilityError('Unable to reach availability server. Please try again.');
    } finally {
      setAvailabilityLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || totalMinutes <= 0) return;
    let active = true;
    queueMicrotask(() => {
      if (active) void fetchAvailability(selectedDateIso, totalMinutes);
    });
    return () => {
      active = false;
    };
  }, [hydrated, selectedDateIso, totalMinutes, fetchAvailability]);

  const handleOpenReview = () => {
    setFormError(null);
    if (effectiveSelectedItems.length === 0) {
      setFormError('Pick at least one quest on the right before confirming.');
      return;
    }
    if (totalMinutes <= 0) {
      setFormError('Pick at least one main quest (not just an add-on).');
      return;
    }
    if (!currentSlot) {
      setFormError('Please select an available time slot first.');
      return;
    }
    if (!guestName.trim()) {
      setFormError('Please enter your name so Ryan knows who booked him.');
      return;
    }
    const cleanPhone = whatsapp.replace(/[^\d]/g, '');
    if (cleanPhone.length < 8) {
      setFormError('Please enter a valid WhatsApp number (at least 8 digits).');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('That email address looks slightly cursed. Fix it or leave it blank.');
      return;
    }

    // Generate one idempotency key per confirmed attempt to prevent accidental duplicates
    idempotencyKeyRef.current =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    setShowReview(true);
  };

  const handleFinalConfirm = async () => {
    if (!currentSlot || isSubmitting) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: guestName.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim() || undefined,
          location: location.trim() || undefined,
          notes: notes.trim() || undefined,
          bookingDate: selectedDateIso,
          startTime: currentSlot.startTime,
          serviceIds: effectiveSelectedItems.map((i) => i.id),
          idempotencyKey: idempotencyKeyRef.current || undefined,
        }),
      });

      const data = (await res.json()) as { booking?: BookingRecord; error?: string };

      if (!res.ok || !data.booking) {
        setShowReview(false);
        setFormError(data.error || 'Could not confirm your booking. Please try again.');
        if (res.status === 409) {
          await fetchAvailability(selectedDateIso, totalMinutes);
        }
        return;
      }

      setLatestBooking(data.booking);
      clearInventory();
      setShowReview(false);
      showToast(`Booking ${data.booking.bookingReference} confirmed!`, 'secondary');
      router.push('/confirmation');
    } catch {
      setShowReview(false);
      setFormError('Network error while saving booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="dot-grid-bg py-10 md:py-12">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-8">
        {/* Page Title */}
        <div className="flex flex-col gap-2">
          <span className="inline-block w-fit px-3 py-1 rounded-full border border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container font-mono text-mono-sm">
            Step 1 &amp; 2 · {tzLabel} Timezone
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            Lock In Your Slot
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Pick an open slot in Pakistan Time (PKT) and drop your WhatsApp number. No passwords,
            no credit card, zero corporate friction.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Date, Time & Guest Details */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Date Picker Card */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 retro-card-shadow flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  1. Choose a Date
                </h2>
                <label className="inline-flex items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant">
                  <Calendar className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <input
                    type="date"
                    min={todayIso}
                    value={selectedDateIso}
                    onChange={(e) => {
                      if (e.target.value) setSelectedDateIso(e.target.value);
                    }}
                    aria-label="Choose booking date"
                    className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-2.5 py-1 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {quickDates.map((date) => {
                  const active = date.iso === selectedDateIso;
                  return (
                    <button
                      key={date.iso}
                      type="button"
                      onClick={() => setSelectedDateIso(date.iso)}
                      className={`p-3 rounded border-2 border-light-on-surface text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary retro-shadow'
                          : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-tertiary-container'
                      }`}
                    >
                      <span
                        className={`block font-mono text-mono-sm ${
                          active ? 'opacity-90' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {date.dayShort}
                      </span>
                      <span className="block font-title text-title-md tabular-nums">
                        {date.monthLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Time Slot Picker Card */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 retro-card-shadow flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  2. Pick a Time ({tzLabel})
                </h2>
                <span className="px-2.5 py-0.5 rounded-full border border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm whitespace-nowrap">
                  {selectedDateDisplay}
                </span>
              </div>

              {totalMinutes <= 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant p-4 rounded border-2 border-dashed border-light-outline bg-light-surface-container-low">
                  Select a quest in your receipt on the right to see live open time slots for that
                  duration.
                </p>
              ) : availabilityLoading ? (
                <div className="flex items-center gap-2.5 p-4 rounded border-2 border-light-outline-variant bg-light-surface-container-low font-mono text-mono-sm text-light-on-surface-variant">
                  <Loader2 className="w-4 h-4 animate-spin text-light-primary shrink-0" aria-hidden="true" />
                  <span>Checking live availability...</span>
                </div>
              ) : availabilityError ? (
                <div
                  role="alert"
                  className="p-4 rounded border-2 border-light-error bg-light-error-container text-light-on-error-container flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-body-sm">{availabilityError}</p>
                </div>
              ) : slots.length === 0 ? (
                <div className="p-4 rounded border-2 border-dashed border-light-outline bg-light-surface-container-low">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {availabilityReason || 'No available time slots left on this date.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {slots.map((slot) => {
                    const active = slot.startTime === selectedStartTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        onClick={() => setSelectedStartTime(slot.startTime)}
                        className={`px-4 py-3 rounded border-2 border-light-on-surface font-mono text-mono-md tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-primary text-light-on-primary retro-shadow'
                            : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-tertiary-container'
                        }`}
                      >
                        {slot.shortLabel}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Guest Details Form */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 retro-card-shadow flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                3. Your Guest Details
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleOpenReview();
                }}
                className="flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Your Name *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      placeholder="e.g. Ayesha"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      WhatsApp Number *
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={24}
                      placeholder="+92 300 1234567"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Email (Optional)
                    </span>
                    <input
                      type="email"
                      maxLength={160}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Preferred Hangout Spot (Optional)
                    </span>
                    <input
                      type="text"
                      maxLength={160}
                      placeholder="e.g. Second Cup, Gulberg"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Chaos Notes for Ryan (Optional)
                  </span>
                  <textarea
                    rows={2}
                    maxLength={500}
                    placeholder="Anything Ryan should mentally prepare for..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="rounded border-2 border-light-on-surface bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>
              </form>
            </section>
          </div>

          {/* Right Column: Quest Receipt & Confirm */}
          <aside className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-24">
            <div className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 retro-card-shadow flex flex-col gap-5">
              <div className="flex items-center justify-between pb-3 border-b-2 border-light-on-surface gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Quest Receipt
                </h2>
                <span className="px-2.5 py-0.5 rounded-full border border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container font-mono text-mono-sm whitespace-nowrap">
                  PROVISIONAL
                </span>
              </div>

              {/* Selected Items */}
              <div className="flex flex-col gap-3">
                {!hydrated ? (
                  <p className="font-mono text-mono-sm text-light-on-surface-variant py-4 text-center">
                    Loading inventory...
                  </p>
                ) : effectiveSelectedItems.length === 0 ? (
                  <div className="p-4 rounded border-2 border-dashed border-light-outline bg-light-surface-container-low flex flex-col gap-3">
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      No quests in your inventory yet. Quick-add one below or browse the full board:
                    </p>
                    <div className="flex flex-col gap-2">
                      {mainQuestsQuick.map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => addQuest(q.id, false)}
                          className="w-full px-3 py-2 rounded border border-light-on-surface bg-light-surface-container-lowest hover:bg-light-tertiary-container flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1.5 font-title text-title-md text-light-on-surface min-w-0 truncate">
                            <Plus className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                            <span className="truncate">{q.name}</span>
                          </span>
                          <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                            {formatPKR(q.price)}
                          </span>
                        </button>
                      ))}
                    </div>
                    <Link
                      href="/quests"
                      className="font-label text-label-md text-light-primary underline underline-offset-4 text-center"
                    >
                      Browse all 10 quests
                    </Link>
                  </div>
                ) : (
                  effectiveSelectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded border border-light-on-surface bg-light-surface-container-low flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-light-on-surface truncate">
                          {item.name}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {item.isAddon ? 'Add-on' : `${item.duration} · Cheesecake not included`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          {formatPKR(item.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeQuest(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="inline-flex items-center justify-center w-7 h-7 rounded border border-light-on-surface hover:bg-light-error-container cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}

                {/* Quick Add-On Upsell */}
                {effectiveSelectedItems.length > 0 && addonAdvice && !hasAdviceAddon && (
                  <button
                    type="button"
                    onClick={() => addQuest(addonAdvice.id, false)}
                    className="p-3 rounded border border-dashed border-lavender-ink bg-lavender-soft/60 hover:bg-lavender-soft flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 font-body text-body-sm text-lavender-ink min-w-0">
                      <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Add {addonAdvice.name}</span>
                    </span>
                    <span className="font-mono text-mono-sm text-lavender-ink tabular-nums shrink-0">
                      +{formatPKR(addonAdvice.price)}
                    </span>
                  </button>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="pt-3 border-t-2 border-light-outline-variant flex flex-col gap-2">
                <div className="flex justify-between font-body text-body-sm gap-2">
                  <span className="text-light-on-surface-variant">Selected Slot</span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums text-right">
                    {currentSlot
                      ? `${selectedDateDisplay} · ${currentSlot.label}`
                      : `${selectedDateDisplay} · Pick a time`}
                  </span>
                </div>
                <div className="flex justify-between font-body text-body-sm gap-2">
                  <span className="text-light-on-surface-variant">Estimated Duration</span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {totalMinutes} min
                  </span>
                </div>
                <div className="flex justify-between font-body text-body-sm gap-2">
                  <span className="text-light-on-surface-variant">Online Payment</span>
                  <span className="font-mono text-mono-sm text-light-secondary">
                    PKR 0 (Settle IRL)
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-2">
                  <span className="font-title text-title-lg text-light-on-surface">
                    Provisional Total
                  </span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    {formatPKR(totalPrice)}
                  </span>
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded border-2 border-light-error bg-light-error-container text-light-on-error-container flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-body-sm">{formError}</p>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenReview}
                disabled={availabilityLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <Ticket className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Review &amp; Confirm Booking</span>
              </button>

              <p className="font-mono text-mono-sm text-light-on-surface-variant text-center">
                Saves your slot atomically and generates your instant ticket. Zero refunds.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Review & Confirm Modal */}
      <AnimatePresence>
        {showReview && currentSlot && (
          <motion.div
            key="review-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isSubmitting && setShowReview(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/50"
          >
            <motion.div
              key="review-modal"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-modal-title"
              className="w-full max-w-lg rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 retro-card-shadow flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b-2 border-light-on-surface">
                <h2
                  id="review-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  Confirm Your Booking
                </h2>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowReview(false)}
                  aria-label="Close review dialog"
                  className="inline-flex items-center justify-center w-8 h-8 rounded border-2 border-light-on-surface hover:bg-light-surface-container cursor-pointer disabled:opacity-50"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 rounded border-2 border-light-on-surface bg-light-surface-container-low text-body-sm">
                <div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    GUEST
                  </span>
                  <p className="font-title text-title-md text-light-on-surface">{guestName}</p>
                </div>
                <div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    WHATSAPP
                  </span>
                  <p className="font-mono text-mono-sm text-light-on-surface">{whatsapp}</p>
                </div>
                <div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    DATE &amp; TIME
                  </span>
                  <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {selectedDateDisplay} · {currentSlot.label}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">SPOT</span>
                  <p className="font-body text-body-sm text-light-on-surface">
                    {location.trim() || 'Spot TBD'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  SELECTED QUESTS ({effectiveSelectedItems.length})
                </span>
                {effectiveSelectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center py-2 border-b border-light-outline-variant last:border-b-0 gap-2"
                  >
                    <span className="font-body text-body-sm text-light-on-surface">
                      {item.name}
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                      {formatPKR(item.price)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-baseline pt-2">
                  <span className="font-title text-title-md text-light-on-surface">
                    Total (Provisional)
                  </span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    {formatPKR(totalPrice)}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded border-2 border-light-on-surface bg-light-tertiary-container/50 flex items-center gap-3">
                <SafeImage
                  src={IMAGES.stickerSweaty}
                  alt="Sweaty stressed sketch sticker"
                  containerClassName="relative w-12 h-12 rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden -rotate-3 retro-shadow shrink-0"
                  className="object-contain p-0.5"
                  sizes="48px"
                />
                <p className="font-body text-body-sm text-light-on-surface">
                  <strong>Point of no return:</strong> Zero refunds, cheesecake not included, and
                  Ryan is already sweating.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowReview(false)}
                  className="flex-1 px-4 py-3 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md hover:bg-light-surface-container transition-colors cursor-pointer disabled:opacity-50"
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleFinalConfirm}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Locking Slot...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Confirm Booking</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
