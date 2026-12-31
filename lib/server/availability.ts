export interface TimeWindow {
  start: string; // HH:mm
  end: string; // HH:mm
}

export interface AvailabilitySettings {
  timezone: string;
  workingDays: number[]; // 0 = Sunday .. 6 = Saturday
  timeWindows: TimeWindow[];
  slotIntervalMinutes: number;
  unavailableDates: string[]; // YYYY-MM-DD
}

export interface ReservedSlotRange {
  startMinutes: number;
  endMinutes: number;
}

export interface ComputedTimeSlot {
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  shortLabel: string;
  label: string;
}

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const DEFAULT_AVAILABILITY_SETTINGS: AvailabilitySettings = {
  timezone: 'Asia/Karachi',
  workingDays: [0, 1, 2, 3, 4, 5, 6],
  timeWindows: [{ start: '11:00', end: '23:00' }],
  slotIntervalMinutes: 30,
  unavailableDates: [],
};

export function isValidDateString(dateStr: string): boolean {
  if (!DATE_PATTERN.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function parseTimeToMinutes(timeStr: string): number {
  const match = TIME_PATTERN.exec(timeStr);
  if (!match) {
    throw new Error(`Invalid time format: ${timeStr}`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function minutesToTime(minutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.floor(minutes)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatMinutes12Hour(minutes: number): string {
  const hh24 = Math.floor(minutes / 60) % 24;
  const mm = minutes % 60;
  const period = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  return `${hh12}:${String(mm).padStart(2, '0')} ${period}`;
}

export function getTimezoneAbbr(timezone: string): string {
  if (timezone === 'Asia/Karachi') return 'PKT';
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'short',
    }).formatToParts(new Date());
    return parts.find((p) => p.type === 'timeZoneName')?.value || timezone;
  } catch {
    return 'PKT';
  }
}

export function getDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function getNowInTimezone(timezone: string): { dateStr: string; minutes: number } {
  const now = new Date();
  let tz = timezone;
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
  } catch {
    tz = 'Asia/Karachi';
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const getPart = (type: string) => parts.find((p) => p.type === type)?.value || '00';
  const dateStr = `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
  const hour = Number(getPart('hour')) % 24;
  const minute = Number(getPart('minute'));
  return { dateStr, minutes: hour * 60 + minute };
}

export function normalizeAvailabilitySettings(raw?: Record<string, unknown>): AvailabilitySettings {
  if (!raw) return DEFAULT_AVAILABILITY_SETTINGS;

  const timezone =
    typeof raw.timezone === 'string' && raw.timezone.trim()
      ? raw.timezone.trim()
      : DEFAULT_AVAILABILITY_SETTINGS.timezone;

  const workingDays = Array.isArray(raw.workingDays)
    ? Array.from(
        new Set(
          raw.workingDays
            .map((d) => Number(d))
            .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
        )
      )
    : DEFAULT_AVAILABILITY_SETTINGS.workingDays;

  const timeWindows = Array.isArray(raw.timeWindows)
    ? raw.timeWindows
        .filter((w): w is { start: string; end: string } => {
          if (!w || typeof w !== 'object') return false;
          const obj = w as Record<string, unknown>;
          return (
            typeof obj.start === 'string' &&
            typeof obj.end === 'string' &&
            TIME_PATTERN.test(obj.start) &&
            TIME_PATTERN.test(obj.end) &&
            parseTimeToMinutes(obj.end) > parseTimeToMinutes(obj.start)
          );
        })
        .map((w) => ({ start: w.start, end: w.end }))
    : DEFAULT_AVAILABILITY_SETTINGS.timeWindows;

  const slotIntervalRaw = Number(raw.slotIntervalMinutes);
  const slotIntervalMinutes =
    Number.isInteger(slotIntervalRaw) && slotIntervalRaw >= 5 && slotIntervalRaw <= 240
      ? slotIntervalRaw
      : DEFAULT_AVAILABILITY_SETTINGS.slotIntervalMinutes;

  const unavailableDates = Array.isArray(raw.unavailableDates)
    ? raw.unavailableDates.filter(
        (d): d is string => typeof d === 'string' && isValidDateString(d)
      )
    : [];

  return {
    timezone,
    workingDays,
    timeWindows: timeWindows.length > 0 ? timeWindows : DEFAULT_AVAILABILITY_SETTINGS.timeWindows,
    slotIntervalMinutes,
    unavailableDates,
  };
}

export function rangesOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function computeAvailableSlots(params: {
  dateStr: string;
  durationMinutes: number;
  settings: AvailabilitySettings;
  reservedRanges: ReservedSlotRange[];
}): { available: boolean; reason?: string; slots: ComputedTimeSlot[] } {
  const { dateStr, durationMinutes, settings, reservedRanges } = params;

  if (!isValidDateString(dateStr)) {
    return { available: false, reason: 'Invalid date format.', slots: [] };
  }

  const now = getNowInTimezone(settings.timezone);
  if (dateStr < now.dateStr) {
    return { available: false, reason: 'That date has already passed.', slots: [] };
  }

  if (settings.unavailableDates.includes(dateStr)) {
    return { available: false, reason: 'Ryan is unavailable on this date.', slots: [] };
  }

  const dayOfWeek = getDayOfWeek(dateStr);
  if (!settings.workingDays.includes(dayOfWeek)) {
    return { available: false, reason: 'No slots configured for this day.', slots: [] };
  }

  const tzAbbr = getTimezoneAbbr(settings.timezone);
  const effectiveDuration = Math.max(durationMinutes, settings.slotIntervalMinutes);
  const step = settings.slotIntervalMinutes;
  const seenStarts = new Set<number>();
  const slots: ComputedTimeSlot[] = [];

  for (const window of settings.timeWindows) {
    const winStart = parseTimeToMinutes(window.start);
    const winEnd = parseTimeToMinutes(window.end);

    for (let start = winStart; start + effectiveDuration <= winEnd; start += step) {
      if (seenStarts.has(start)) continue;
      const end = start + effectiveDuration;

      // Skip slots that have already started today in the configured timezone
      if (dateStr === now.dateStr && start <= now.minutes) {
        continue;
      }

      const conflicts = reservedRanges.some((r) => rangesOverlap(start, end, r.startMinutes, r.endMinutes));
      if (conflicts) continue;

      seenStarts.add(start);
      const startTime = minutesToTime(start);
      const endTime = minutesToTime(end);
      const shortLabel = formatMinutes12Hour(start);

      slots.push({
        startTime,
        endTime,
        startMinutes: start,
        endMinutes: end,
        shortLabel,
        label: `${shortLabel} ${tzAbbr}`,
      });
    }
  }

  slots.sort((a, b) => a.startMinutes - b.startMinutes);

  if (slots.length === 0) {
    return {
      available: false,
      reason: 'No open slots left for this duration on the selected date.',
      slots: [],
    };
  }

  return { available: true, slots };
}

export function validateSlotAgainstSettings(params: {
  dateStr: string;
  startTime: string;
  durationMinutes: number;
  settings: AvailabilitySettings;
  reservedRanges: ReservedSlotRange[];
}): { valid: true; startMinutes: number; endMinutes: number; endTime: string } | { valid: false; error: string; status: number } {
  const { dateStr, startTime, durationMinutes, settings, reservedRanges } = params;

  if (!isValidDateString(dateStr)) {
    return { valid: false, error: 'Please select a valid booking date.', status: 400 };
  }
  if (!TIME_PATTERN.test(startTime)) {
    return { valid: false, error: 'Please select a valid start time.', status: 400 };
  }
  if (durationMinutes <= 0) {
    return {
      valid: false,
      error: 'Please select at least one main quest (not just an add-on).',
      status: 400,
    };
  }

  const now = getNowInTimezone(settings.timezone);
  if (dateStr < now.dateStr) {
    return { valid: false, error: 'Cannot book a date in the past.', status: 400 };
  }
  if (settings.unavailableDates.includes(dateStr)) {
    return { valid: false, error: 'Ryan is unavailable on the selected date.', status: 409 };
  }
  if (!settings.workingDays.includes(getDayOfWeek(dateStr))) {
    return { valid: false, error: 'Bookings are not available on the selected day.', status: 409 };
  }

  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = startMinutes + durationMinutes;

  if (dateStr === now.dateStr && startMinutes <= now.minutes) {
    return { valid: false, error: 'That time slot has already passed today.', status: 409 };
  }

  const fitsWindow = settings.timeWindows.some((w) => {
    const winStart = parseTimeToMinutes(w.start);
    const winEnd = parseTimeToMinutes(w.end);
    const aligned = (startMinutes - winStart) % settings.slotIntervalMinutes === 0;
    return startMinutes >= winStart && endMinutes <= winEnd && aligned;
  });

  if (!fitsWindow) {
    return {
      valid: false,
      error: 'The selected time slot does not fit within available hours for this duration.',
      status: 409,
    };
  }

  const hasOverlap = reservedRanges.some((r) =>
    rangesOverlap(startMinutes, endMinutes, r.startMinutes, r.endMinutes)
  );
  if (hasOverlap) {
    return {
      valid: false,
      error: 'That time slot was just booked by someone else. Please pick another time.',
      status: 409,
    };
  }

  return {
    valid: true,
    startMinutes,
    endMinutes,
    endTime: minutesToTime(endMinutes),
  };
}
