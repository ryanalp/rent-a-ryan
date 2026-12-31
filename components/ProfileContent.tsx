'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BatteryLow,
  Camera,
  FolderHeart,
  Heart,
  Shirt,
  Smile,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  IMAGES,
  LOADOUT_ITEMS,
  PROFILE_STATS,
  WHATSAPP_STICKERS,
} from '@/lib/data';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

export function ProfileContent() {
  const { showSticker } = useBooking();
  const [portraitMode, setPortraitMode] = useState<'sprite' | 'irl'>('sprite');
  return (
    <main className="dot-grid-bg py-10 md:py-14">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-8">
        {/* Top Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full border border-light-on-surface bg-lavender-soft text-lavender-ink font-mono text-mono-sm mb-2">
              Player 01 · Dossier
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-surface">
              The Unofficial Bio &amp; Stats of Ryan
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container w-fit whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Main Profile Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Portrait + Specs + Equipped Gear */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-5 retro-card-shadow">
              <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-light-on-surface gap-2">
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
                      : 'Real photo of Ryan wearing a maroon cap, glasses, and black hoodie sticking his tongue out'
                  }
                  containerClassName="relative w-full h-full"
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 340px"
                />
                <div className="absolute bottom-3 left-3 -rotate-2 px-2.5 py-1 rounded border-2 border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container retro-shadow">
                  <span className="font-mono text-mono-sm">MAROON CAP + GLASSES</span>
                </div>
              </div>

              {/* HP Bar */}
              <div className="mt-4 p-3 rounded border-2 border-light-on-surface bg-light-surface-container-low flex flex-col gap-1.5">
                <div className="flex items-center justify-between font-mono text-mono-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-light-primary">
                    <Heart className="w-4 h-4 fill-light-primary" aria-hidden="true" />
                    HP (Pre-Coffee)
                  </span>
                  <span className="tabular-nums">64 / 100</span>
                </div>
                <div className="h-3 rounded-full border-2 border-light-on-surface bg-light-surface-container overflow-hidden">
                  <div className="h-full w-[64%] bg-light-primary" />
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <div className="flex justify-between text-body-sm gap-2">
                  <span className="text-light-on-surface-variant">Class</span>
                  <span className="font-title text-title-md text-right">Professional yapper</span>
                </div>
                <div className="flex justify-between text-body-sm gap-2">
                  <span className="text-light-on-surface-variant">Timezone</span>
                  <span className="font-mono text-mono-sm">PKT (UTC+5)</span>
                </div>
                <div className="flex justify-between text-body-sm gap-2">
                  <span className="text-light-on-surface-variant">Refund Policy</span>
                  <span className="font-mono text-mono-sm text-light-primary">Absolutely Not</span>
                </div>
              </div>
            </div>

            {/* Equipped Loadout */}
            <div className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-5 retro-card-shadow flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Equipped Loadout
              </h2>
              <div className="flex flex-col gap-2.5">
                {LOADOUT_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="p-3 rounded border border-light-on-surface bg-light-surface-container-low flex items-center gap-3"
                  >
                    {item.icon === 'shirt' && (
                      <Shirt className={`w-5 h-5 shrink-0 ${item.iconColor}`} aria-hidden="true" />
                    )}
                    {item.icon === 'battery' && (
                      <BatteryLow
                        className={`w-5 h-5 shrink-0 ${item.iconColor}`}
                        aria-hidden="true"
                      />
                    )}
                    {item.icon === 'folder' && (
                      <FolderHeart
                        className={`w-5 h-5 shrink-0 ${item.iconColor}`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface">{item.title}</p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Column: Bio + Stats + Achievements + CTA */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Bio Card */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 md:p-8 retro-card-shadow flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  So, who is this guy?
                </h2>
                <span className="px-2.5 py-1 rounded-full border border-light-on-surface bg-light-tertiary-container text-light-on-tertiary-container font-mono text-mono-sm whitespace-nowrap">
                  SELF-CERTIFIED
                </span>
              </div>
              <p className="font-body text-body-lg text-light-on-surface leading-relaxed">
                Ryan is a 20-something Computer Science survivor who built an entire
                enterprise-grade booking website just to avoid texting people back like a normal
                human being.
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                He brings strong opinions on mediocre restaurants, unsolicited explanations of
                things you were happier not knowing, and a 50/50 chance of arriving within 20
                minutes of the agreed time. He is not qualified for anything specific, yet somehow
                carries himself with the confidence of a senior consultant.
              </p>
              <div className="p-4 rounded border-2 border-light-on-surface bg-light-surface-container-low flex items-center gap-4">
                <SafeImage
                  src={IMAGES.stickerSweaty}
                  alt="Sweaty stressed sketch sticker"
                  containerClassName="relative w-14 h-14 rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden -rotate-3 retro-shadow shrink-0"
                  className="object-contain p-1"
                  sizes="56px"
                />
                <div className="flex items-start gap-2.5 min-w-0">
                  <AlertTriangle
                    className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-body text-body-sm text-light-on-surface">
                    <strong>Disclaimer:</strong> Booking Ryan does not include cheesecake, emotional
                    stability, or him remembering where he parked.
                  </p>
                </div>
              </div>
            </section>

            {/* Verified IRL Photos */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 md:p-8 retro-card-shadow flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-light-primary" aria-hidden="true" />
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Verified IRL Evidence
                  </h2>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Actual Ryan
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <figure className="rounded-md border-2 border-light-on-surface bg-light-surface-container-low p-3 retro-shadow -rotate-1 hover:rotate-0 transition-transform">
                  <SafeImage
                    src={IMAGES.ryanRealTongue}
                    alt="Ryan wearing his maroon cap and black hoodie sticking his tongue out"
                    containerClassName="relative w-full aspect-square rounded border-2 border-light-on-surface overflow-hidden bg-light-surface-container"
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 320px"
                  />
                  <figcaption className="mt-2.5 flex items-center justify-between gap-2 font-mono text-mono-sm">
                    <span className="text-light-on-surface font-semibold">Exhibit A</span>
                    <span className="text-light-on-surface-variant">Tongue out, zero regrets</span>
                  </figcaption>
                </figure>

                <figure className="rounded-md border-2 border-light-on-surface bg-light-surface-container-low p-3 retro-shadow rotate-1 hover:rotate-0 transition-transform">
                  <SafeImage
                    src={IMAGES.ryanRealMirror}
                    alt="Mirror selfie of Ryan in a maroon cap and black long-sleeve Henley"
                    containerClassName="relative w-full aspect-square rounded border-2 border-light-on-surface overflow-hidden bg-light-surface-container"
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 320px"
                  />
                  <figcaption className="mt-2.5 flex items-center justify-between gap-2 font-mono text-mono-sm">
                    <span className="text-light-on-surface font-semibold">Exhibit B</span>
                    <span className="text-light-on-surface-variant">Lobby mirror check</span>
                  </figcaption>
                </figure>
              </div>
            </section>

            {/* Full Stat Sheet */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 md:p-8 retro-card-shadow flex flex-col gap-5">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Character Stat Sheet
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {PROFILE_STATS.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-1.5">
                    <div className="flex justify-between font-mono text-mono-sm">
                      <span>{stat.label}</span>
                      <span
                        className={`tabular-nums font-semibold ${
                          stat.displayValue === '-∞' || stat.displayValue === '0'
                            ? 'text-light-primary'
                            : stat.isUnknown
                              ? 'text-lavender-ink'
                              : ''
                        }`}
                      >
                        {stat.displayValue}
                      </span>
                    </div>
                    <div className="h-3.5 rounded-full border-2 border-light-on-surface bg-light-surface-container overflow-hidden">
                      {stat.isUnknown ? (
                        <div
                          className="h-full w-full opacity-75 bg-[repeating-linear-gradient(45deg,#EDE9FE_0px,#EDE9FE_6px,#4C3A8A_6px,#4C3A8A_10px)]"
                          aria-hidden="true"
                        />
                      ) : stat.percent > 0 ? (
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          style={{ width: `${stat.percent}%`, transformOrigin: 'left center' }}
                          className={`h-full ${stat.colorClass}`}
                        />
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t-2 border-light-outline-variant">
                <div className="p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
                  <span className="font-mono text-mono-sm text-light-primary">SPECIAL SKILL</span>
                  <p className="font-title text-title-md text-light-on-surface">
                    Teaching things nobody asked about
                  </p>
                </div>
                <div className="p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
                  <span className="font-mono text-mono-sm text-light-primary">
                    BIGGEST WEAKNESS
                  </span>
                  <p className="font-title text-title-md text-light-on-surface">
                    Leaving the house before 4pm
                  </p>
                </div>
              </div>
            </section>

            {/* Achievements */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 md:p-8 retro-card-shadow flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Unlocked Achievements
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ACHIEVEMENTS.map((ach) => (
                  <div
                    key={ach.title}
                    className="p-4 rounded border-2 border-light-on-surface bg-light-surface-container-low flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {ach.title}
                      </h3>
                      <span className="font-mono text-mono-sm text-lavender-ink shrink-0">
                        {ach.badge}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {ach.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* WhatsApp Sticker Arsenal */}
            <section className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 md:p-8 retro-card-shadow flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Smile className="w-5 h-5 text-light-primary" aria-hidden="true" />
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    WhatsApp Sticker Arsenal
                  </h2>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Tap any sticker to react
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {WHATSAPP_STICKERS.map((sticker) => (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() =>
                      showSticker({
                        image: sticker.src,
                        alt: sticker.alt,
                        title: sticker.label.toUpperCase() + '!',
                        subtitle: 'Certified WhatsApp Classic',
                      })
                    }
                    className="group p-2.5 rounded-md border-2 border-light-on-surface bg-light-surface-container-low hover:bg-light-tertiary-container retro-shadow retro-press transition-colors flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <SafeImage
                      src={sticker.src}
                      alt={sticker.alt}
                      containerClassName="relative w-full aspect-square rounded border border-light-on-surface/40 bg-light-surface-container-lowest overflow-hidden"
                      className="object-contain p-1 transition-transform duration-200 group-hover:scale-105"
                      sizes="130px"
                    />
                    <span className="font-mono text-[11px] font-semibold text-light-on-surface text-center leading-tight">
                      {sticker.label}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Action Bar */}
            <div className="rounded-lg border-2 border-light-on-surface bg-light-tertiary-container p-6 retro-card-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-tertiary-container">
                  Still want to hang out with him?
                </h3>
                <p className="font-body text-body-sm text-light-on-tertiary-container">
                  Brave choice. Pick a quest and lock in a time slot.
                </p>
              </div>
              <Link
                href="/quests"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container shrink-0 whitespace-nowrap transition-colors"
              >
                <span>Browse Quests</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
