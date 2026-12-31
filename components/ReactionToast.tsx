'use client';

import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Zap } from 'lucide-react';
import { useBooking } from '@/lib/store';

export function ReactionToast() {
  const { toastMessage, toastVariant, dismissToast } = useBooking();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          key="reaction-toast"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.18 }}
          onClick={dismissToast}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 max-w-sm rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-4 py-3 retro-card-shadow flex items-center gap-3 cursor-pointer no-print"
        >
          {toastVariant === 'secondary' ? (
            <CheckCircle2 className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
          ) : (
            <Zap className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
          )}
          <p className="font-body text-body-sm text-light-on-surface">{toastMessage}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
