import { business, type DayKey, type WeeklyHours } from '../content/site';

const DAY_KEYS: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const WEEKLY_DISPLAY_ORDER: DayKey[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun',
];

const DAY_SHORT_LABELS: Record<DayKey, string> = {
  sun: 'Sun',
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
};

const DAY_FULL_LABELS: Record<DayKey, string> = {
  sun: 'Sunday',
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
};

function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatHourShort(time: string): string {
  const [rawHours, minutes] = time.split(':').map(Number);
  const period = rawHours >= 12 ? 'PM' : 'AM';
  const hour12 = rawHours % 12 || 12;
  return minutes === 0
    ? `${hour12} ${period}`
    : `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

function formatHourRange(open: string, close: string): string {
  const formatFull = (time: string) => {
    const [rawHours, minutes] = time.split(':').map(Number);
    const period = rawHours >= 12 ? 'PM' : 'AM';
    const hour12 = rawHours % 12 || 12;
    return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
  };
  return `${formatFull(open)} – ${formatFull(close)}`;
}

function getNewYorkNow(referenceDate: Date = new Date()): {
  dayIndex: number;
  dayKey: DayKey;
  minutes: number;
} {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: business.timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(referenceDate);
  const weekdayPart =
    parts.find((p) => p.type === 'weekday')?.value.toLowerCase().slice(0, 3) ??
    'mon';
  const hourPart = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
  const minutePart = Number(
    parts.find((p) => p.type === 'minute')?.value ?? '0'
  );

  const dayIndex = Math.max(0, DAY_KEYS.indexOf(weekdayPart as DayKey));
  const dayKey = DAY_KEYS[dayIndex];
  const normalizedHour = hourPart === 24 ? 0 : hourPart;

  return {
    dayIndex,
    dayKey,
    minutes: normalizedHour * 60 + minutePart,
  };
}

/**
 * Returns live status in America/New_York time, e.g.:
 * "Open now until 5 PM" or "Closed · opens Mon 9 AM"
 */
export function getOpenStatus(
  hours: WeeklyHours,
  referenceDate: Date = new Date()
): string {
  const { dayIndex, dayKey, minutes } = getNewYorkNow(referenceDate);
  const todayHours = hours[dayKey];

  if (todayHours) {
    const openMinutes = parseTimeToMinutes(todayHours.open);
    const closeMinutes = parseTimeToMinutes(todayHours.close);

    if (minutes >= openMinutes && minutes < closeMinutes) {
      return `Open now until ${formatHourShort(todayHours.close)}`;
    }

    if (minutes < openMinutes) {
      return `Closed · opens ${DAY_SHORT_LABELS[dayKey]} ${formatHourShort(todayHours.open)}`;
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const nextDayKey = DAY_KEYS[(dayIndex + offset) % 7];
    const nextHours = hours[nextDayKey];
    if (nextHours) {
      return `Closed · opens ${DAY_SHORT_LABELS[nextDayKey]} ${formatHourShort(nextHours.open)}`;
    }
  }

  return 'Closed';
}

export interface WeeklyHourRow {
  dayKey: DayKey;
  label: string;
  hoursLabel: string;
  isToday: boolean;
}

export function getWeeklyHourRows(
  hours: WeeklyHours,
  referenceDate: Date = new Date()
): WeeklyHourRow[] {
  const { dayKey: todayKey } = getNewYorkNow(referenceDate);

  return WEEKLY_DISPLAY_ORDER.map((dayKey) => {
    const entry = hours[dayKey];
    return {
      dayKey,
      label: DAY_FULL_LABELS[dayKey],
      hoursLabel: entry ? formatHourRange(entry.open, entry.close) : 'Closed',
      isToday: dayKey === todayKey,
    };
  });
}
