'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  todayIso: string;
  selectedIso: string;
  onSelect: (iso: string) => void;
}

const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const NAV =
  'p-2 rounded border-2 border-light-on-surface bg-light-surface-container-low hover:bg-light-tertiary-container cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed';

// Month index = year * 12 + zero-based month, so moving between years is simple
const monthIndex = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;

export function DateCalendar({ todayIso, selectedIso, onSelect }: Props) {
  const [view, setView] = useState(() => monthIndex(selectedIso));
  const [direction, setDirection] = useState(1);

  const year = Math.floor(view / 12);
  const month = view % 12;
  const first = new Date(Date.UTC(year, month, 1));
  const blanks = first.getUTCDay();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const title = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(first);

  const move = (step: number) => {
    setDirection(step);
    setView((v) => v + step);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <button type="button" className={NAV} onClick={() => move(-1)} disabled={view <= monthIndex(todayIso)} aria-label="Previous month">
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <span className="font-title text-title-md text-light-on-surface" aria-live="polite">
          {title}
        </span>
        <button type="button" className={NAV} onClick={() => move(1)} aria-label="Next month">
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-mono-sm text-light-on-surface-variant">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={view}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d * 40, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -40, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.18 }}
            className="grid grid-cols-7 gap-1.5 p-0.5"
          >
            {Array.from({ length: blanks }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const iso = new Date(Date.UTC(year, month, i + 1)).toISOString().slice(0, 10);
              const active = iso === selectedIso;
              const past = iso < todayIso;
              return (
                <motion.button
                  key={iso}
                  type="button"
                  disabled={past}
                  onClick={() => onSelect(iso)}
                  whileHover={past ? undefined : { y: -2 }}
                  whileTap={past ? undefined : { scale: 0.92 }}
                  aria-label={iso}
                  aria-pressed={active}
                  className={`aspect-square rounded border-2 font-title text-body-sm tabular-nums transition-colors ${
                    past
                      ? 'border-transparent text-light-on-surface-variant opacity-35 cursor-not-allowed'
                      : active
                        ? 'border-light-on-surface bg-light-primary text-light-on-primary retro-shadow cursor-pointer'
                        : `border-light-on-surface text-light-on-surface cursor-pointer hover:bg-light-tertiary-container ${
                            iso === todayIso ? 'bg-light-secondary-container' : 'bg-light-surface-container-low'
                          }`
                  }`}
                >
                  {i + 1}
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
