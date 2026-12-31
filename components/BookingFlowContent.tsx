'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADDON_ADVICE,
  BOOKING_DATES,
  IMAGES,
  MAIN_QUESTS,
  SERVICES,
  formatPKR,
} from '@/lib/data';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

export function BookingFlowContent() {
  const router = useRouter();
  const {
    hydrated,
    selectedIds,
    addQuest,
    removeQuest,
    createBooking,
    showToast,
  } = useBooking();

  const firstOpenDate = BOOKING_DATES.find((d) => !d.disabled)!;
  const defaultSlot =
    firstOpenDate.slots.find((s) => !s.booked && s.shortTime === '4:30 PM') ||
    firstOpenDate.slots.find((s) => !s.booked)!;

  const [selectedDateId, setSelectedDateId] = useState(firstOpenDate.id);
  const [selectedTimeStr, setSelectedTimeStr] = useState(defaultSlot.time);
  const [guestName, setGuestName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentDate = useMemo(
    () => BOOKING_DATES.find((d) => d.id === selectedDateId) || firstOpenDate,
    [selectedDateId, firstOpenDate]
  );

  const currentSlot = useMemo(() => {
    const found = currentDate.slots.find((s) => s.time === selectedTimeStr && !s.booked);
    return found || currentDate.slots.find((s) => !s.booked) || defaultSlot;
  }, [currentDate, selectedTimeStr, defaultSlot]);

  const effectiveSelectedItems = useMemo(
    () => SERVICES.filter((s) => selectedIds.includes(s.id)),
    [selectedIds]
  );

  const totalPrice = useMemo(
    () => effectiveSelectedItems.reduce((sum, item) => sum + item.price, 0),
    [effectiveSelectedItems]
  );

  const totalMinutes = useMemo(
    () => effectiveSelectedItems.reduce((sum, item) => sum + item.minutes, 0),
    [effectiveSelectedItems]
  );

  const hasAdviceAddon = selectedIds.includes(ADDON_ADVICE.id);

  const handleDateChange = (dateId: string) => {
    const nextDate = BOOKING_DATES.find((d) => d.id === dateId);
    if (!nextDate || nextDate.disabled) return;
    setSelectedDateId(dateId);
    const firstSlot = nextDate.slots.find((s) => !s.booked);
    if (firstSlot) {
      setSelectedTimeStr(firstSlot.time);
    }
  };

  const handleOpenReview = () => {
    setFormError(null);
    if (effectiveSelectedItems.length === 0) {
      setFormError('Pick at least one quest on the right before confirming.');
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
    setShowReview(true);
  };

  const handleFinalConfirm = async () => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    const created = createBooking({
      guestName,
      whatsapp,
      email,
      location: location.trim() || 'Second Cup / Cafe TBD',
      notes,
      dateId: currentDate.id,
      dateLabel: currentDate.label,
      isoDate: currentDate.isoDate,
      timeSlot: currentSlot.time,
      timeHour24: currentSlot.hour24,
      timeMinute: currentSlot.minute,
      itemIds: effectiveSelectedItems.map((i) => i.id),
    });
    setIsSubmitting(false);
    setShowReview(false);
    showToast(`Ticket ${created.ticketCode} locked in!`, 'secondary');
    router.push('/confirmation');
  };

  return (
    <main className="dot-grid-bg py-10 md:py-12">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-8">
        {/* Page Title */}
        <div className="flex flex-col gap-2">
          <span className="inline-block w-fit px-3 py-1 rounded-full border border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container font-mono text-mono-sm">
            Step 1 &amp; 2 · PKT Timezone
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
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  1. Choose a Date
                </h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  JAN 2027
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {BOOKING_DATES.map((date) => {
                  const active = date.id === currentDate.id;
                  const openCount = date.slots.filter((s) => !s.booked).length;
                  if (date.disabled) {
                    return (
                      <button
                        key={date.id}
                        type="button"
                        disabled
                        className="p-3 rounded border-2 border-light-outline-variant bg-light-surface-container text-light-on-surface-variant text-left opacity-60 cursor-not-allowed"
                      >
                        <span className="block font-mono text-mono-sm">{date.dayShort}</span>
                        <span className="block font-title text-title-md tabular-nums">
                          {date.monthLabel}
                        </span>
                        <span className="block font-mono text-mono-sm mt-1">
                          {date.disabledReason || 'Unavailable'}
                        </span>
                      </button>
                    );
                  }
                  return (
                    <button
                      key={date.id}
                      type="button"
                      onClick={() => handleDateChange(date.id)}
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
                      <span
                        className={`block font-mono text-mono-sm mt-1 tabular-nums ${
                          active ? 'text-light-on-primary' : 'text-light-secondary'
                        }`}
                      >
                        {openCount} {openCount === 1 ? 'slot' : 'slots'}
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
                  2. Pick a Time (PKT)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full border border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm whitespace-nowrap">
                  UTC+5
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {currentDate.slots.map((slot) => {
                  const active = slot.time === currentSlot.time;
                  if (slot.booked) {
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled
                        className="px-4 py-3 rounded border-2 border-light-outline-variant bg-light-surface-container text-light-on-surface-variant font-mono text-mono-sm opacity-60 cursor-not-allowed tabular-nums"
                      >
                        {slot.shortTime} (Booked)
                      </button>
                    );
                  }
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      onClick={() => setSelectedTimeStr(slot.time)}
                      className={`px-4 py-3 rounded border-2 border-light-on-surface font-mono text-mono-md tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary retro-shadow'
                          : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-tertiary-container'
                      }`}
                    >
                      {slot.shortTime}
                    </button>
                  );
                })}
              </div>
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
                      {MAIN_QUESTS.slice(0, 3).map((q) => (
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
                      href="/#quests"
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
                {effectiveSelectedItems.length > 0 && !hasAdviceAddon && (
                  <button
                    type="button"
                    onClick={() => addQuest(ADDON_ADVICE.id, false)}
                    className="p-3 rounded border border-dashed border-lavender-ink bg-lavender-soft/60 hover:bg-lavender-soft flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 font-body text-body-sm text-lavender-ink min-w-0">
                      <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Add Unsolicited life advice (add-on)</span>
                    </span>
                    <span className="font-mono text-mono-sm text-lavender-ink tabular-nums shrink-0">
                      +{formatPKR(ADDON_ADVICE.price)}
                    </span>
                  </button>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="pt-3 border-t-2 border-light-outline-variant flex flex-col gap-2">
                <div className="flex justify-between font-body text-body-sm gap-2">
                  <span className="text-light-on-surface-variant">Selected Slot</span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums text-right">
                    {currentDate.label} · {currentSlot.time}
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
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                <Ticket className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Review &amp; Confirm Booking</span>
              </button>

              <p className="font-mono text-mono-sm text-light-on-surface-variant text-center">
                Generates your instant ticket + WhatsApp handoff. Zero refunds.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Review & Confirm Modal */}
      <AnimatePresence>
        {showReview && (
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
                    {currentDate.label} · {currentSlot.time}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">SPOT</span>
                  <p className="font-body text-body-sm text-light-on-surface">
                    {location.trim() || 'Second Cup / Cafe TBD'}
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
