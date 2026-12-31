'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Plus,
  Terminal,
} from 'lucide-react';
import {
  CHARACTER_ATTRIBUTES,
  FAQS,
  FEATURED_PRIMARY_ID,
  FEATURED_SECONDARY_IDS,
  HOME_STATS,
  IMAGES,
  KNOWN_BUGS,
  formatPKR,
} from '@/lib/data';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

export function LandingContent() {
  const { services, selectedIds, totalPrice, totalMinutes, toggleQuest, openDrawer } = useBooking();
  const [portraitMode, setPortraitMode] = useState<'sprite' | 'irl'>('sprite');

  const primaryQuest = services.find((s) => s.id === FEATURED_PRIMARY_ID) || services[0];
  const secondaryQuests = FEATURED_SECONDARY_IDS.map((id) =>
    services.find((s) => s.id === id)
  ).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const primaryAdded = primaryQuest ? selectedIds.includes(primaryQuest.id) : false;

  return (
    <main id="top">
      {/* A. Hero / Title Screen */}
      <section className="dot-grid-bg border-b-2 border-light-on-surface">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg pt-8 pb-10 md:pt-12 md:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:col-span-7 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm">
                  <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Deployed in prod · No refunds
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-on-surface bg-lavender-soft text-lavender-ink font-mono text-mono-sm">
                  PKT · Probably awake
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                Your favourite person, now available for booking.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface max-w-prose text-pretty">
                Quality time, questionable decisions, unforgettable experiences. Book now. Regret
                later.
              </p>

              <div className="inline-flex items-center gap-2.5 w-fit px-3.5 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest retro-shadow">
                <Clock className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
                <span className="font-mono text-mono-sm text-light-on-surface">
                  Limited availability. Unfortunately, Ryan has a life too.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#quests"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors whitespace-nowrap"
                >
                  <Compass className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Explore Services</span>
                </a>

                <button
                  type="button"
                  onClick={openDrawer}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded border-2 border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg retro-shadow retro-press hover:bg-light-tertiary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Book Ryan</span>
                </button>
              </div>
            </motion.div>

            {/* Hero Ryan Sprite Portrait + Tilted Sticker Callouts */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-4 md:p-5 retro-card-shadow">
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b-2 border-light-on-surface">
                  <span className="font-mono text-mono-sm text-light-on-surface truncate">
                    {portraitMode === 'sprite' ? 'ryan_sprite_v1.png' : 'ryan_irl_tongue.jpg'}
                  </span>
                  <div className="flex items-center gap-1 p-0.5 rounded border border-light-on-surface bg-light-surface-container-low shrink-0">
                    <button
                      type="button"
                      onClick={() => setPortraitMode('sprite')}
                      className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        portraitMode === 'sprite'
                          ? 'bg-light-on-surface text-light-surface'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Sprite
                    </button>
                    <button
                      type="button"
                      onClick={() => setPortraitMode('irl')}
                      className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        portraitMode === 'irl'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      IRL
                    </button>
                  </div>
                </div>

                <div className="relative rounded border-2 border-light-on-surface bg-light-tertiary-container overflow-hidden aspect-square">
                  <SafeImage
                    src={portraitMode === 'sprite' ? IMAGES.ryanPortrait : IMAGES.ryanRealTongue}
                    alt={
                      portraitMode === 'sprite'
                        ? 'Pixel art portrait of Ryan wearing a maroon cap, glasses, and black hoodie sticking his tongue out'
                        : 'Photo of Ryan wearing a maroon cap, glasses, and black hoodie sticking his tongue out'
                    }
                    containerClassName="relative w-full h-full"
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 420px"
                  />
                  <div className="absolute bottom-3 left-3 -rotate-2 px-3 py-1.5 rounded border-2 border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container retro-shadow">
                    <span className="font-label text-label-sm">AUDACITY: MAX · PKR ONLY</span>
                  </div>
                  <div className="absolute top-3 right-3 rotate-2 px-2.5 py-1 rounded border-2 border-light-on-surface bg-lavender-soft text-lavender-ink retro-shadow">
                    <span className="font-mono text-mono-sm">
                      {portraitMode === 'sprite' ? 'AURA: -∞' : 'PHONE 1%'}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      CS Major · Maroon Cap Main
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      No online checkout · Finalise on WhatsApp
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded border-2 border-light-on-surface bg-light-surface-container-low text-light-on-surface font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0">
                    LVL 27
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Retro Highlight Strip */}
        <div className="border-t-2 border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container py-2.5 px-gutter-md">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center md:justify-between gap-x-6 gap-y-1 font-mono text-mono-sm">
            <span>Guest booking only (no signup)</span>
            <span aria-hidden="true">·</span>
            <span>Cheesecake not included</span>
            <span aria-hidden="true">·</span>
            <span>Instant ticket + WhatsApp handoff</span>
            <span aria-hidden="true">·</span>
            <span>Zero refunds</span>
          </div>
        </div>
      </section>

      {/* B. Meet Your Rental (Character Sheet) */}
      <section
        id="character-sheet"
        className="bg-light-surface-container-low py-10 md:py-12 border-b-2 border-light-on-surface"
      >
        <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full border border-light-on-surface bg-lavender-soft text-lavender-ink font-mono text-mono-sm mb-2">
                Character Sheet
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                Meet Your Rental
              </h2>
            </div>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container transition-colors w-fit whitespace-nowrap"
            >
              <span>Full Bio &amp; Stats</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <article className="rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest p-6 md:p-8 retro-card-shadow flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {CHARACTER_ATTRIBUTES.map((attr) => (
                <div
                  key={attr.label}
                  className="flex flex-col gap-1.5 p-4 rounded border-2 border-light-on-surface bg-light-surface-container-low"
                >
                  <span className="font-mono text-mono-sm text-light-primary">{attr.label}</span>
                  <span className="font-title text-title-md text-light-on-surface">
                    {attr.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Playful RPG Bars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t-2 border-light-outline-variant">
              {HOME_STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between font-mono text-mono-sm">
                    <span>{stat.label}</span>
                    <span className="tabular-nums">{stat.displayValue}</span>
                  </div>
                  <div className="h-3 rounded-full border-2 border-light-on-surface bg-light-surface-container overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      style={{ width: `${stat.percent}%`, transformOrigin: 'left center' }}
                      className={`h-full ${stat.colorClass}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* C. Featured Quests — Asymmetric Bento Grid with Scene Art */}
      <section id="quests" className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg py-10 md:py-12">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            Featured quests
          </h2>

          <Link
            href="/quests"
            className="inline-flex items-center gap-1.5 font-title text-body-sm font-semibold text-light-on-surface border-b-2 border-light-primary pb-0.5 hover:text-light-primary transition-colors whitespace-nowrap"
          >
            <span>See all 10 quests</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        {/* Running total bar when inventory has selections */}
        {selectedIds.length > 0 && (
          <div className="mb-6 rounded-md border-2 border-light-on-surface bg-light-tertiary-container px-5 py-3.5 retro-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-mono-sm text-light-on-tertiary-container tabular-nums">
              <span className="font-semibold">
                {selectedIds.length} {selectedIds.length === 1 ? 'quest' : 'quests'} selected
              </span>
              <span aria-hidden="true">·</span>
              <span>{totalMinutes} min estimated</span>
              <span aria-hidden="true">·</span>
              <span className="text-light-primary font-semibold">{formatPKR(totalPrice)}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={openDrawer}
                className="font-label text-label-md underline underline-offset-4 text-light-on-tertiary-container hover:text-light-primary cursor-pointer whitespace-nowrap"
              >
                View Inventory
              </button>
              <Link
                href="/booking"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-md retro-press hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {/* Left Tall Featured Card */}
          <article className="lg:row-span-2 group border-2 border-light-on-surface bg-light-tertiary-container retro-card-shadow flex flex-col overflow-hidden">
            <Link
              href={`/quests/${primaryQuest.id}`}
              className="relative flex-1 min-h-[280px] sm:min-h-[360px] lg:min-h-[380px] border-b-2 border-light-on-surface overflow-hidden bg-light-surface-container-low block"
            >
              <SafeImage
                src={primaryQuest.image}
                alt={primaryQuest.name}
                containerClassName="relative w-full h-full"
                className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 380px"
              />
            </Link>

            <div className="p-5 flex flex-col justify-between gap-4">
              <Link href={`/quests/${primaryQuest.id}`} className="flex flex-col gap-2">
                <h3 className="font-headline text-headline-md text-light-on-tertiary-container leading-tight group-hover:text-light-primary transition-colors">
                  {primaryQuest.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-tertiary-container/90">
                  {primaryQuest.desc}
                </p>
              </Link>

              <div className="flex items-end justify-between gap-3 pt-1">
                <div className="flex flex-col shrink-0">
                  <span className="font-title text-title-lg font-bold text-light-on-surface tabular-nums">
                    {formatPKR(primaryQuest.price)}
                  </span>
                  <span className="font-body text-body-sm text-light-on-tertiary-container/80 tabular-nums">
                    {primaryQuest.shortDuration}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleQuest(primaryQuest.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 border-2 border-light-on-surface font-title text-body-sm font-semibold retro-shadow retro-press transition-colors whitespace-nowrap cursor-pointer ${
                    primaryAdded
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-tertiary-container text-light-on-tertiary-container hover:bg-light-surface-container-lowest'
                  }`}
                >
                  {primaryAdded ? (
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{primaryAdded ? 'Added' : 'Add'}</span>
                </button>
              </div>
            </div>
          </article>

          {/* Right 2x2 Featured Quest Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
            {secondaryQuests.map((quest) => {
              const added = selectedIds.includes(quest.id);
              return (
                <article
                  key={quest.id}
                  className="group border-2 border-light-on-surface bg-light-surface-container-lowest retro-card-shadow flex flex-col justify-between overflow-hidden"
                >
                  <Link
                    href={`/quests/${quest.id}`}
                    className="relative aspect-[16/9] border-b-2 border-light-on-surface overflow-hidden bg-light-surface-container-low block shrink-0"
                  >
                    <SafeImage
                      src={quest.image}
                      alt={quest.name}
                      containerClassName="relative w-full h-full"
                      className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                    />
                  </Link>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <Link href={`/quests/${quest.id}`} className="flex flex-col gap-1.5">
                      <h3 className="font-headline text-title-md text-light-on-surface leading-snug group-hover:text-light-primary transition-colors">
                        {quest.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                        {quest.desc}
                      </p>
                    </Link>

                    <div className="flex items-end justify-between gap-3 pt-1">
                      <div className="flex flex-col shrink-0">
                        <span className="font-title text-title-md font-bold text-light-on-surface tabular-nums">
                          {formatPKR(quest.price)}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          {quest.shortDuration}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleQuest(quest.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 border-2 border-light-on-surface font-title text-body-sm font-semibold retro-shadow retro-press transition-colors whitespace-nowrap cursor-pointer ${
                          added
                            ? 'bg-light-secondary text-light-on-secondary'
                            : 'bg-light-tertiary-container text-light-on-tertiary-container hover:bg-butter-gold'
                        }`}
                      >
                        {added ? (
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{added ? 'Added' : 'Add'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. How It Works */}
      <section
        id="how-it-works"
        className="border-y-2 border-light-on-surface bg-light-surface-container-low py-10 md:py-12"
      >
        <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg">
          <div className="mb-6">
            <span className="inline-block px-3 py-1 rounded-full border border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm mb-2">
              Quest Flow
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: '1',
                title: 'Pick your experience.',
                body: 'Add one quest or stack multiple into your inventory.',
                highlight: false,
              },
              {
                num: '2',
                title: 'Choose your date and time.',
                body: 'Select from genuinely open slots in Pakistan Time (PKT).',
                highlight: false,
              },
              {
                num: '3',
                title: 'Enter your details.',
                body: 'Book as a guest with just your name and WhatsApp number.',
                highlight: false,
              },
              {
                num: '4',
                title: 'Congratulations. Ryan has been booked.',
                body: 'Instant confirmation ticket plus one-tap WhatsApp handoff.',
                highlight: true,
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest p-5 retro-card-shadow flex flex-col gap-3"
              >
                <span
                  className={`w-9 h-9 rounded border-2 border-light-on-surface font-headline text-headline-md flex items-center justify-center tabular-nums ${
                    step.highlight
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-tertiary-container text-light-on-tertiary-container'
                  }`}
                >
                  {step.num}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">{step.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Known Bugs */}
      <section id="known-bugs" className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg py-10 md:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <SafeImage
              src={IMAGES.stickerSideEye}
              alt="Side-eye reaction sticker"
              containerClassName="relative w-14 h-14 rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden -rotate-3 retro-shadow shrink-0"
              className="object-contain p-1"
              sizes="56px"
            />
            <div>
              <span className="inline-block px-3 py-1 rounded-full border border-light-on-surface bg-light-error-container text-light-on-error-container font-mono text-mono-sm mb-2">
                Known Bugs · Won&apos;t Fix
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                Open Issues (No Patch Planned)
              </h2>
            </div>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
            Instead of fake 5-star reviews, here is a brutally honest changelog of Ryan&apos;s
            flaws.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {KNOWN_BUGS.map((bug) => (
            <div
              key={bug.id}
              className="rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest p-4 retro-card-shadow flex items-start gap-4"
            >
              <span
                className={`px-2.5 py-1 rounded border border-light-on-surface font-mono text-mono-sm shrink-0 tabular-nums ${
                  bug.variant === 'lavender'
                    ? 'bg-lavender-soft text-lavender-ink'
                    : 'bg-light-surface-variant text-light-on-surface-variant'
                }`}
              >
                {bug.id}
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-surface">{bug.title}</p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant mt-1">
                  {bug.meta}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F. Frequently Asked Questions */}
      <section
        id="faq"
        className="border-t-2 border-light-on-surface bg-light-surface-container-low py-10 md:py-12"
      >
        <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg">
          <div className="text-center mb-8">
            <span className="inline-block px-3 py-1 rounded-full border border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm mb-2">
              Frequently Asked Questions
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Serious Answers to Reasonable Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="rounded border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer select-none hover:bg-light-surface-container transition-colors">
                  <span className="font-title text-title-md text-light-on-surface">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className="faq-chevron w-5 h-5 text-light-on-surface transition-transform duration-150 shrink-0"
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-5 pb-4 pt-2 border-t border-light-outline-variant bg-light-surface-container-low">
                  <p className="font-body text-body-md text-light-on-surface">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* G. Final CTA */}
      <section className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg py-10 md:py-12">
        <div className="rounded-lg border-2 border-light-on-surface bg-light-tertiary-container p-6 md:p-10 retro-card-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <SafeImage
              src={IMAGES.stickerDogBlep}
              alt="Goofy dog sticking tongue out sticker"
              containerClassName="hidden sm:block relative w-16 h-16 rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden rotate-2 retro-shadow shrink-0"
              className="object-contain p-1"
              sizes="64px"
            />
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-tertiary-container">
                Still scrolling? Just book Ryan already.
              </h2>
              <p className="font-body text-body-md text-light-on-tertiary-container">
                Reserve a slot in 30 seconds. Sort out the chaos on WhatsApp.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors shrink-0 whitespace-nowrap cursor-pointer"
          >
            <Calendar className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Book Ryan Now</span>
          </button>
        </div>
      </section>
    </main>
  );
}
