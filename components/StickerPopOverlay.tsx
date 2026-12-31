'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useBooking } from '@/lib/store';
import { SafeImage } from '@/components/SafeImage';

export function StickerPopOverlay() {
  const { stickerPopup, dismissSticker } = useBooking();

  return (
    <AnimatePresence>
      {stickerPopup && (
        <motion.div
          key="sticker-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={dismissSticker}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-light-on-surface/50 cursor-pointer no-print"
        >
          <motion.div
            initial={{ scale: 0.85, rotate: -3, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="max-w-sm w-full rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-6 retro-card-shadow flex flex-col items-center text-center gap-4"
          >
            <SafeImage
              src={stickerPopup.image}
              alt={stickerPopup.alt}
              containerClassName="relative w-52 h-52 rounded-lg border-2 border-light-on-surface bg-light-surface-container-low overflow-hidden"
              className="object-contain p-2"
              sizes="208px"
            />
            <div className="flex flex-col gap-1">
              <p className="font-headline text-headline-md text-light-on-surface">
                {stickerPopup.title}
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant">
                {stickerPopup.subtitle}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
