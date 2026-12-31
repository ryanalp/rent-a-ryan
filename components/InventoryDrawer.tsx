'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Backpack, Trash2, X } from 'lucide-react';
import { useBooking } from '@/lib/store';
import { IMAGES, formatPKR } from '@/lib/data';
import { SafeImage } from '@/components/SafeImage';

export function InventoryDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    selectedItems,
    totalPrice,
    totalMinutes,
    removeQuest,
    showToast,
  } = useBooking();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <motion.div
          key="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={closeDrawer}
          className="fixed inset-0 z-50 flex justify-end bg-light-on-surface/40"
        >
          <motion.aside
            key="drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Quest Inventory"
            className="w-full max-w-md bg-light-surface border-l-2 border-light-on-surface h-full flex flex-col justify-between p-6 overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b-2 border-light-on-surface">
                <div className="flex items-center gap-2">
                  <Backpack className="w-5 h-5 text-light-primary" aria-hidden="true" />
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Quest Inventory
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close inventory"
                  className="inline-flex items-center justify-center w-9 h-9 rounded border-2 border-light-on-surface bg-light-surface-container-lowest hover:bg-light-surface-container cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                {selectedItems.length === 0 ? (
                  <div className="rounded-md border-2 border-light-outline-variant bg-light-surface-container-low p-6 text-center flex flex-col items-center gap-3">
                    <SafeImage
                      src={IMAGES.stickerBroWait}
                      alt="Bro wait reaction sticker"
                      containerClassName="relative w-24 h-24 rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest overflow-hidden"
                      className="object-cover"
                      sizes="96px"
                    />
                    <p className="font-title text-title-md text-light-on-surface">
                      Inventory is empty.
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Ryan remains unbooked and mildly unimpressed. Pick a quest to get started.
                    </p>
                  </div>
                ) : (
                  selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded border-2 border-light-on-surface bg-light-surface-container-lowest p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-light-on-surface truncate">
                          {item.name}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {formatPKR(item.price)} · {item.duration}
                          {item.isAddon ? ' · Add-on' : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeQuest(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-on-surface hover:bg-light-error-container text-light-on-surface transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-6 border-t-2 border-light-on-surface mt-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Estimated Duration
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {totalMinutes} min
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-title text-title-lg text-light-on-surface">
                  Total (Provisional)
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {formatPKR(totalPrice)}
                </span>
              </div>

              {selectedItems.length > 0 ? (
                <Link
                  href="/booking"
                  onClick={closeDrawer}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded border-2 border-light-on-surface bg-light-primary text-light-on-primary font-label text-label-lg retro-shadow retro-press hover:bg-light-primary-container transition-colors"
                >
                  <span>Continue to Date &amp; Time</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    showToast('Pick at least one quest first!');
                    closeDrawer();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded border-2 border-light-on-surface bg-light-surface-container text-light-on-surface-variant font-label text-label-lg cursor-pointer hover:bg-light-tertiary-container hover:text-light-on-tertiary-container transition-colors"
                >
                  <span>Continue to Date &amp; Time</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
