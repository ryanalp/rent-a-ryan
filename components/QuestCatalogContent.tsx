'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Plus,
  PlusCircle,
  XCircle,
} from 'lucide-react';
import {
  ADDON_ADVICE,
  QUEST_GROUPS,
  QuestService,
  SERVICES,
  buildWhatsAppUrl,
  formatPKR,
} from '@/lib/data';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

interface QuestCatalogContentProps {
  initialExpandedId?: string;
}

export function QuestCatalogContent({ initialExpandedId }: QuestCatalogContentProps) {
  const router = useRouter();
  const { selectedIds, totalPrice, totalMinutes, toggleQuest, addQuest, openDrawer, showToast } =
    useBooking();

  const validInitial =
    initialExpandedId && SERVICES.some((s) => s.id === initialExpandedId)
      ? initialExpandedId
      : null;

  const [expandedId, setExpandedId] = useState<string | null>(validInitial);
  const [addonMap, setAddonMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!validInitial) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(`quest-row-${validInitial}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [validInitial]);

  const handleToggleExpand = (questId: string) => {
    setExpandedId((prev) => (prev === questId ? null : questId));
  };

  const handleToggleAddon = (questId: string, checked: boolean) => {
    setAddonMap((prev) => ({ ...prev, [questId]: checked }));
  };

  const handleBookFromDetail = (quest: QuestService) => {
    addQuest(quest.id, false);
    if (!quest.isAddon && addonMap[quest.id]) {
      addQuest(ADDON_ADVICE.id, false);
    }
    router.push('/booking');
  };

  const handleAddFromDetail = (quest: QuestService) => {
    addQuest(quest.id, true);
    if (!quest.isAddon && addonMap[quest.id]) {
      addQuest(ADDON_ADVICE.id, false);
      showToast(`Added "${quest.name}" + Life Advice add-on to inventory.`);
    }
  };

  return (
    <main className="bg-light-surface py-10 md:py-14">
      <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-10">
        {/* Top Row */}
        <div className="flex flex-col gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border-2 border-light-on-surface bg-light-surface-container-lowest font-label text-label-md retro-shadow retro-press hover:bg-light-tertiary-container w-fit whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-light-on-surface">
                All 10 quests
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Click any quest to expand full details, inclusions, and add-ons.
              </p>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
              Provisional prices · PKT
            </span>
          </div>
        </div>

        {/* Running total banner when inventory has items */}
        {selectedIds.length > 0 && (
          <div className="rounded-md border-2 border-light-on-surface bg-light-tertiary-container px-5 py-3.5 retro-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

        {/* Grouped Quest Catalog */}
        <div className="flex flex-col gap-12">
          {QUEST_GROUPS.map((group) => {
            const items = SERVICES.filter((s) => s.group === group.id);
            return (
              <section key={group.id} aria-labelledby={`group-${group.id}`}>
                <h2
                  id={`group-${group.id}`}
                  className="font-headline text-headline-md text-light-on-surface pb-3 border-b-2 border-light-on-surface"
                >
                  {group.title}
                </h2>

                <div className="divide-y divide-dashed divide-light-outline-variant">
                  {items.map((quest) => {
                    const isExpanded = expandedId === quest.id;
                    const isAdded = selectedIds.includes(quest.id);
                    const includeAddon = Boolean(addonMap[quest.id]);
                    const computedTotal =
                      quest.price + (!quest.isAddon && includeAddon ? ADDON_ADVICE.price : 0);
                    const whatsappAskUrl = buildWhatsAppUrl(
                      `Hey Ryan, quick question about "${quest.name}" (${formatPKR(quest.price)}): `
                    );

                    return (
                      <article
                        key={quest.id}
                        id={`quest-row-${quest.id}`}
                        className={`transition-colors ${
                          isExpanded ? 'bg-light-surface-container-low/70' : ''
                        }`}
                      >
                        {/* Collapsed / Header Row */}
                        <div
                          role="button"
                          tabIndex={0}
                          aria-expanded={isExpanded}
                          onClick={() => handleToggleExpand(quest.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleToggleExpand(quest.id);
                            }
                          }}
                          className="py-6 px-2 sm:px-3 flex flex-col sm:flex-row sm:items-center gap-5 cursor-pointer group hover:bg-light-surface-container-low/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary"
                        >
                          {/* Thumbnail */}
                          <div className="relative w-full sm:w-44 md:w-52 aspect-[16/10] border-2 border-light-on-surface overflow-hidden bg-light-surface-container shrink-0">
                            <SafeImage
                              src={quest.image}
                              alt={quest.name}
                              containerClassName="relative w-full h-full"
                              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              sizes="(max-width: 640px) 100vw, 208px"
                            />
                          </div>

                          {/* Middle Title & Description */}
                          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-title text-title-lg font-bold text-light-on-surface group-hover:text-light-primary transition-colors">
                                {quest.name}
                              </h3>
                              {quest.isAddon && (
                                <span className="font-mono text-mono-sm text-lavender-ink">
                                  · Add-on
                                </span>
                              )}
                            </div>
                            <p className="font-body text-body-sm text-light-on-surface-variant max-w-xl">
                              {quest.desc}
                            </p>
                            <span className="inline-flex items-center gap-1 mt-1 font-mono text-mono-sm text-light-primary">
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                              <span>{isExpanded ? 'Hide details' : 'View details'}</span>
                            </span>
                          </div>

                          {/* Right Price, Duration & Add Button */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 sm:min-w-[140px]">
                            <div className="text-left sm:text-right">
                              <p className="font-title text-title-lg font-bold text-light-on-surface tabular-nums">
                                {formatPKR(quest.price)}
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                {quest.shortDuration}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleQuest(quest.id);
                              }}
                              className={`inline-flex items-center gap-1.5 px-4 py-2 border-2 border-light-on-surface font-title text-body-sm font-semibold retro-shadow retro-press transition-colors whitespace-nowrap cursor-pointer ${
                                isAdded
                                  ? 'bg-light-secondary text-light-on-secondary'
                                  : 'bg-light-tertiary-container text-light-on-tertiary-container hover:bg-butter-gold'
                              }`}
                            >
                              {isAdded ? (
                                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                              ) : (
                                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                              )}
                              <span>{isAdded ? 'Added' : 'Add'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Expanded Full Quest Detail View */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              key={`detail-${quest.id}`}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-2 sm:px-4 pb-8 pt-2">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                  {/* Left Detail Card: Large Art + Duration & Location */}
                                  <div className="lg:col-span-5 rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-4 sm:p-5 retro-card-shadow">
                                    <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-light-on-surface gap-2">
                                      <span className="font-mono text-mono-sm text-light-on-surface">
                                        {quest.code}
                                      </span>
                                      <span className="font-label text-label-sm text-light-tertiary whitespace-nowrap">
                                        Provisional Price
                                      </span>
                                    </div>

                                    <div className="rounded border-2 border-light-on-surface bg-light-surface-container-low overflow-hidden aspect-[4/3]">
                                      <SafeImage
                                        src={quest.image}
                                        alt={quest.name}
                                        containerClassName="relative w-full h-full"
                                        className="object-cover"
                                        sizes="(max-width: 1024px) 100vw, 380px"
                                      />
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                      <div className="p-3 rounded border border-light-on-surface bg-light-surface-container-low">
                                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                                          DURATION
                                        </span>
                                        <p className="font-title text-title-lg text-light-on-surface tabular-nums">
                                          {quest.duration}
                                        </p>
                                      </div>
                                      <div className="p-3 rounded border border-light-on-surface bg-light-surface-container-low">
                                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                                          LOCATION
                                        </span>
                                        <p className="font-title text-title-md text-light-on-surface">
                                          {quest.location}
                                        </p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Right Detail Card: Included / Not Included / Add-on / Actions */}
                                  <div className="lg:col-span-7 rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-5 sm:p-7 retro-card-shadow flex flex-col gap-5">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                      <div className="min-w-0">
                                        <span className="font-mono text-mono-sm text-lavender-ink block mb-1">
                                          {quest.isAddon ? 'Add-on item' : 'Quest details'}
                                        </span>
                                        <h4 className="font-headline text-headline-md text-light-on-surface">
                                          {quest.name}
                                        </h4>
                                      </div>
                                      <div className="text-left sm:text-right shrink-0">
                                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                                          RATE
                                        </span>
                                        <p className="font-headline text-headline-md text-light-primary tabular-nums">
                                          {formatPKR(quest.price)}
                                        </p>
                                      </div>
                                    </div>

                                    <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                                      {quest.desc}
                                    </p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      <div className="p-4 rounded border-2 border-light-on-surface bg-light-secondary-container/40 flex flex-col gap-2">
                                        <span className="font-mono text-mono-sm text-light-secondary">
                                          INCLUDED
                                        </span>
                                        <ul className="font-body text-body-sm text-light-on-surface flex flex-col gap-1.5">
                                          {quest.included.map((item) => (
                                            <li key={item} className="flex items-start gap-2">
                                              <CheckCircle2
                                                className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                                                aria-hidden="true"
                                              />
                                              <span>{item}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>

                                      <div className="p-4 rounded border-2 border-light-on-surface bg-light-error-container/40 flex flex-col gap-2">
                                        <span className="font-mono text-mono-sm text-light-error">
                                          NOT INCLUDED
                                        </span>
                                        <ul className="font-body text-body-sm text-light-on-surface flex flex-col gap-1.5">
                                          {quest.notIncluded.map((item) => (
                                            <li key={item} className="flex items-start gap-2">
                                              <XCircle
                                                className="w-4 h-4 text-light-error shrink-0 mt-0.5"
                                                aria-hidden="true"
                                              />
                                              <span>{item}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    </div>

                                    {!quest.isAddon && (
                                      <label className="p-4 rounded-md border-2 border-light-on-surface bg-light-surface-container-low flex items-center justify-between gap-4 cursor-pointer hover:bg-light-tertiary-container/30 transition-colors">
                                        <div className="flex items-center gap-3">
                                          <input
                                            type="checkbox"
                                            checked={includeAddon}
                                            onChange={(e) =>
                                              handleToggleAddon(quest.id, e.target.checked)
                                            }
                                            className="w-5 h-5 rounded border-2 border-light-on-surface accent-light-primary cursor-pointer shrink-0"
                                          />
                                          <div>
                                            <p className="font-title text-title-md text-light-on-surface">
                                              {ADDON_ADVICE.name}
                                            </p>
                                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                              He gives it regardless, but now it is on the receipt.
                                            </p>
                                          </div>
                                        </div>
                                        <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                                          +{formatPKR(ADDON_ADVICE.price)}
                                        </span>
                                      </label>
                                    )}

                                    <div className="pt-4 border-t-2 border-light-on-surface flex flex-col gap-4">
                                      <div className="flex items-center justify-between gap-4">
                                        <span className="font-title text-title-lg text-light-on-surface">
                                          Quest Total (Provisional)
                                        </span>
                                        <span className="font-headline text-headline-md text-light-primary tabular-nums">
                                          {formatPKR(computedTotal)}
                                        </span>
                                      </div>

                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <button
                                          type="button"
                                          onClick={() => handleBookFromDetail(quest)}
                                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                                        >
                                          <Calendar className="w-5 h-5 shrink-0" aria-hidden="true" />
                                          <span>Book This Quest</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => handleAddFromDetail(quest)}
                                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded border-2 border-light-on-surface bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg retro-shadow retro-press hover:bg-light-tertiary-container transition-colors cursor-pointer whitespace-nowrap"
                                        >
                                          <PlusCircle
                                            className="w-5 h-5 shrink-0"
                                            aria-hidden="true"
                                          />
                                          <span>Add to Inventory</span>
                                        </button>
                                      </div>

                                      <a
                                        href={whatsappAskUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border-2 border-light-on-surface bg-light-secondary-container text-light-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity"
                                      >
                                        <MessageCircle
                                          className="w-4 h-4 shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span>Ask Ryan a Question on WhatsApp</span>
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
