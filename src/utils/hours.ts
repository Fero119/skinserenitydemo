import { business, type DayKey, type WeeklyHours } from '../content/site';

const DAY_ORDER: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const WEEK_DISPLAY_ORDER: DayKey[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun',
];

const SHORT_DAY_LABELS: Record<DayKey, string> = {
  sun: 'Sun',
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
};

const FULL_DAY_LABELS: Record<DayKey, string> = {
  sun: 'Sunday',
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
};

const WEEKDAY_MAP: Record<string, DayKey> = {
  Sun: 'sun',
  Mon: 'mon',
  Tue: 'tue',
  Wed: 'wed',
  Thu: 'thu',
  Fri: 'fri',
  Sat: 'sat',
};

function parseTimeToMinutes(timeStr: string): number {
  const [hoursStr, minutesStr] = timeStr.split(':');
  return Number(hoursStr) * 60 + Number(minutesStr);
}

export function formatTimeShort(timeStr: string): string {
  const [hoursRaw, minutesRaw] = timeStr.split(':').map(Number);
  const period = hoursRaw >= 12 ? 'PM' : 'AM';
  const hour12 = hoursRaw % 12 === 0 ? 12 : hoursRaw % 12;
  if (minutesRaw === 0) {
    return `${hour12} ${period}`;
  }
  const paddedMin = String(minutesRaw).padStart(2, '0');
  return `${hour12}:${paddedMin} ${period}`;
}

export function formatTimeFull(timeStr: string): string {
  const [hoursRaw, minutesRaw] = timeStr.split(':').map(Number);
  const period = hoursRaw >= 12 ? 'PM' : 'AM';
  const hour12 = hoursRaw % 12 === 0 ? 12 : hoursRaw % 12;
  const paddedMin = String(minutesRaw).padStart(2, '0');
  return `${hour12}:${paddedMin} ${period}`;
}

function getClinicNowParts(
  now: Date = new Date(),
  timezone: string = business.timezone
): { dayKey: DayKey; minutes: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(now);
  const weekdayPart = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourPart = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minutePart = Number(
    parts.find((p) => p.type === 'minute')?.value ?? '0'
  );

  return {
    dayKey: WEEKDAY_MAP[weekdayPart] ?? 'mon',
    minutes: (hourPart % 24) * 60 + minutePart,
  };
}

export function getCurrentDayKey(
  now: Date = new Date(),
  timezone: string = business.timezone
): DayKey {
  return getClinicNowParts(now, timezone).dayKey;
}

export interface WeeklyScheduleRow {
  dayKey: DayKey;
  dayName: string;
  hoursLabel: string;
}

export function getWeeklyScheduleRows(hours: WeeklyHours): WeeklyScheduleRow[] {
  return WEEK_DISPLAY_ORDER.map((dayKey) => {
    const slot = hours[dayKey];
    return {
      dayKey,
      dayName: FULL_DAY_LABELS[dayKey],
      hoursLabel: slot
        ? `${formatTimeFull(slot.open)} – ${formatTimeFull(slot.close)}`
        : 'Closed',
    };
  });
}

export interface OpenStatus {
  isOpen: boolean;
  text: string;
}

export interface OpenStatusOptions {
  variant?: 'short' | 'detailed';
}

/**
 * Computes whether an office is currently open in the clinic's timezone
 * (America/New_York) and formats a concise human-readable status string.
 */
export function getOpenStatus(
  hours: WeeklyHours,
  now: Date = new Date(),
  timezone: string = business.timezone,
  options: OpenStatusOptions = {}
): OpenStatus {
  const variant = options.variant ?? 'short';
  const dayLabels = variant === 'detailed' ? FULL_DAY_LABELS : SHORT_DAY_LABELS;

  const { dayKey: currentDayKey, minutes: currentMinutes } = getClinicNowParts(
    now,
    timezone
  );
  const currentDayIndex = DAY_ORDER.indexOf(currentDayKey);
  const todaySchedule = hours[currentDayKey];

  if (todaySchedule) {
    const openMinutes = parseTimeToMinutes(todaySchedule.open);
    const closeMinutes = parseTimeToMinutes(todaySchedule.close);

    if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
      return {
        isOpen: true,
        text:
          variant === 'detailed'
            ? `Open now · closes ${formatTimeShort(todaySchedule.close)}`
            : `Open now until ${formatTimeShort(todaySchedule.close)}`,
      };
    }

    if (currentMinutes < openMinutes) {
      return {
        isOpen: false,
        text: `Closed · opens ${dayLabels[currentDayKey]} ${formatTimeShort(todaySchedule.open)}`,
      };
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const nextDayKey = DAY_ORDER[(currentDayIndex + offset) % 7];
    const nextSchedule = hours[nextDayKey];
    if (nextSchedule) {
      return {
        isOpen: false,
        text: `Closed · opens ${dayLabels[nextDayKey]} ${formatTimeShort(nextSchedule.open)}`,
      };
    }
  }

  return {
    isOpen: false,
    text: 'Closed',
  };
}
