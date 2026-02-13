/**
 * time.ts — Time and date formatting utilities
 *
 * Provides human-readable relative time formatting, date formatting,
 * and various time-related utilities for the application.
 */

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface TimeFormatOptions {
  /** Whether to include "ago" suffix */
  suffix?: boolean;
  /** Maximum unit to display (e.g., 'day' will never show weeks/months) */
  maxUnit?: TimeUnit;
  /** Minimum unit to display (e.g., 'minute' will never show seconds) */
  minUnit?: TimeUnit;
  /** Use abbreviated units (e.g., "5m" instead of "5 minutes") */
  abbreviated?: boolean;
  /** Custom "now" text for very recent times */
  nowText?: string;
  /** Threshold in seconds below which "now" is shown */
  nowThreshold?: number;
  /** Locale for formatting */
  locale?: string;
}

export type TimeUnit =
  | 'second'
  | 'minute'
  | 'hour'
  | 'day'
  | 'week'
  | 'month'
  | 'year';

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

/** Time constants in milliseconds */
const MS = {
  second: 1000,
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  year: 365 * 24 * 60 * 60 * 1000,
};

/** Time unit order for comparison */
const UNIT_ORDER: TimeUnit[] = [
  'second',
  'minute',
  'hour',
  'day',
  'week',
  'month',
  'year',
];

/** Full unit names (singular and plural) */
const UNIT_NAMES: Record<TimeUnit, [string, string]> = {
  second: ['second', 'seconds'],
  minute: ['minute', 'minutes'],
  hour: ['hour', 'hours'],
  day: ['day', 'days'],
  week: ['week', 'weeks'],
  month: ['month', 'months'],
  year: ['year', 'years'],
};

/** Abbreviated unit names */
const UNIT_ABBREV: Record<TimeUnit, string> = {
  second: 's',
  minute: 'm',
  hour: 'h',
  day: 'd',
  week: 'w',
  month: 'mo',
  year: 'y',
};

/* -------------------------------------------------------------------------- */
/*  Core functions                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Convert a date string, Date object, or timestamp to a Date object.
 */
function toDate(input: string | Date | number): Date {
  if (input instanceof Date) return input;
  if (typeof input === 'number') return new Date(input);
  return new Date(input);
}

/**
 * Get the difference between two dates in milliseconds.
 */
function getDiffMs(
  from: string | Date | number,
  to: string | Date | number = new Date()
): number {
  return toDate(to).getTime() - toDate(from).getTime();
}

/**
 * Check if a time unit is within the allowed range.
 */
function isUnitAllowed(
  unit: TimeUnit,
  minUnit?: TimeUnit,
  maxUnit?: TimeUnit
): boolean {
  const unitIndex = UNIT_ORDER.indexOf(unit);
  if (minUnit && unitIndex < UNIT_ORDER.indexOf(minUnit)) return false;
  if (maxUnit && unitIndex > UNIT_ORDER.indexOf(maxUnit)) return false;
  return true;
}

/* -------------------------------------------------------------------------- */
/*  Relative time formatting                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Format a date as a relative time string (e.g., "2 hours ago").
 *
 * @example
 * timeAgo('2024-01-15T10:00:00Z') // "3 days ago"
 * timeAgo(new Date(Date.now() - 60000)) // "1 minute ago"
 * timeAgo(someDate, { abbreviated: true }) // "5m"
 */
export function timeAgo(
  date: string | Date | number,
  options: TimeFormatOptions = {}
): string {
  const {
    suffix = true,
    maxUnit,
    minUnit,
    abbreviated = false,
    nowText = 'just now',
    nowThreshold = 10,
  } = options;

  const diffMs = getDiffMs(date);
  const absDiff = Math.abs(diffMs);

  // Future dates
  if (diffMs < 0) {
    return formatFuture(-diffMs, options);
  }

  // Very recent (within threshold)
  if (absDiff < nowThreshold * 1000) {
    return nowText;
  }

  // Find the appropriate unit
  const units: { unit: TimeUnit; threshold: number; divisor: number }[] = [
    { unit: 'year', threshold: MS.year, divisor: MS.year },
    { unit: 'month', threshold: MS.month, divisor: MS.month },
    { unit: 'week', threshold: MS.week, divisor: MS.week },
    { unit: 'day', threshold: MS.day, divisor: MS.day },
    { unit: 'hour', threshold: MS.hour, divisor: MS.hour },
    { unit: 'minute', threshold: MS.minute, divisor: MS.minute },
    { unit: 'second', threshold: MS.second, divisor: MS.second },
  ];

  for (const { unit, threshold, divisor } of units) {
    if (absDiff >= threshold && isUnitAllowed(unit, minUnit, maxUnit)) {
      const value = Math.floor(absDiff / divisor);

      if (abbreviated) {
        return `${value}${UNIT_ABBREV[unit]}${suffix ? ' ago' : ''}`;
      }

      const [singular, plural] = UNIT_NAMES[unit];
      const unitText = value === 1 ? singular : plural;
      return `${value} ${unitText}${suffix ? ' ago' : ''}`;
    }
  }

  return nowText;
}

/**
 * Format a future date as a relative time string.
 */
function formatFuture(
  diffMs: number,
  options: TimeFormatOptions = {}
): string {
  const { abbreviated = false, maxUnit, minUnit } = options;

  const units: { unit: TimeUnit; threshold: number; divisor: number }[] = [
    { unit: 'year', threshold: MS.year, divisor: MS.year },
    { unit: 'month', threshold: MS.month, divisor: MS.month },
    { unit: 'week', threshold: MS.week, divisor: MS.week },
    { unit: 'day', threshold: MS.day, divisor: MS.day },
    { unit: 'hour', threshold: MS.hour, divisor: MS.hour },
    { unit: 'minute', threshold: MS.minute, divisor: MS.minute },
    { unit: 'second', threshold: MS.second, divisor: MS.second },
  ];

  for (const { unit, threshold, divisor } of units) {
    if (diffMs >= threshold && isUnitAllowed(unit, minUnit, maxUnit)) {
      const value = Math.floor(diffMs / divisor);

      if (abbreviated) {
        return `in ${value}${UNIT_ABBREV[unit]}`;
      }

      const [singular, plural] = UNIT_NAMES[unit];
      const unitText = value === 1 ? singular : plural;
      return `in ${value} ${unitText}`;
    }
  }

  return 'now';
}

/* -------------------------------------------------------------------------- */
/*  Date formatting                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Format a date as a short date string.
 *
 * @example
 * formatShortDate('2024-01-15') // "Jan 15"
 * formatShortDate('2024-01-15', true) // "Jan 15, 2024"
 */
export function formatShortDate(
  date: string | Date | number,
  includeYear: boolean = false
): string {
  const d = toDate(date);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  const month = months[d.getMonth()];
  const day = d.getDate();

  if (includeYear) {
    return `${month} ${day}, ${d.getFullYear()}`;
  }

  // Include year if not current year
  const currentYear = new Date().getFullYear();
  if (d.getFullYear() !== currentYear) {
    return `${month} ${day}, ${d.getFullYear()}`;
  }

  return `${month} ${day}`;
}

/**
 * Format a date as a full date string.
 *
 * @example
 * formatFullDate('2024-01-15') // "January 15, 2024"
 */
export function formatFullDate(date: string | Date | number): string {
  const d = toDate(date);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/**
 * Format a date as ISO 8601 date string (YYYY-MM-DD).
 */
export function formatISODate(date: string | Date | number): string {
  const d = toDate(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format a date as a time string (HH:MM).
 */
export function formatTime(
  date: string | Date | number,
  use24Hour: boolean = false
): string {
  const d = toDate(date);
  const hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');

  if (use24Hour) {
    return `${String(hours).padStart(2, '0')}:${minutes}`;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes} ${period}`;
}

/**
 * Format a date as a full datetime string.
 *
 * @example
 * formatDateTime('2024-01-15T14:30:00Z') // "Jan 15, 2024 at 2:30 PM"
 */
export function formatDateTime(
  date: string | Date | number,
  use24Hour: boolean = false
): string {
  return `${formatShortDate(date, true)} at ${formatTime(date, use24Hour)}`;
}

/* -------------------------------------------------------------------------- */
/*  Duration formatting                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Format a duration in milliseconds as a human-readable string.
 *
 * @example
 * formatDuration(3661000) // "1h 1m 1s"
 * formatDuration(86400000) // "1d 0h 0m"
 */
export function formatDuration(
  ms: number,
  options: { maxUnits?: number; abbreviated?: boolean } = {}
): string {
  const { maxUnits = 3, abbreviated = true } = options;
  const abs = Math.abs(ms);

  if (abs < 1000) {
    return abbreviated ? '0s' : '0 seconds';
  }

  const parts: string[] = [];
  let remaining = abs;

  const units: { divisor: number; unit: TimeUnit }[] = [
    { divisor: MS.year, unit: 'year' },
    { divisor: MS.day, unit: 'day' },
    { divisor: MS.hour, unit: 'hour' },
    { divisor: MS.minute, unit: 'minute' },
    { divisor: MS.second, unit: 'second' },
  ];

  for (const { divisor, unit } of units) {
    if (remaining >= divisor && parts.length < maxUnits) {
      const value = Math.floor(remaining / divisor);
      remaining %= divisor;

      if (abbreviated) {
        parts.push(`${value}${UNIT_ABBREV[unit]}`);
      } else {
        const [singular, plural] = UNIT_NAMES[unit];
        parts.push(`${value} ${value === 1 ? singular : plural}`);
      }
    }
  }

  return parts.join(' ');
}

/* -------------------------------------------------------------------------- */
/*  Date comparison utilities                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Check if a date is today.
 */
export function isToday(date: string | Date | number): boolean {
  const d = toDate(date);
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

/**
 * Check if a date is yesterday.
 */
export function isYesterday(date: string | Date | number): boolean {
  const d = toDate(date);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear()
  );
}

/**
 * Check if a date is within the last N days.
 */
export function isWithinDays(
  date: string | Date | number,
  days: number
): boolean {
  const diffMs = getDiffMs(date);
  return diffMs >= 0 && diffMs < days * MS.day;
}

/**
 * Check if a date is in the future.
 */
export function isFuture(date: string | Date | number): boolean {
  return getDiffMs(date) < 0;
}

/**
 * Check if a date is in the past.
 */
export function isPast(date: string | Date | number): boolean {
  return getDiffMs(date) > 0;
}

/**
 * Get the start of a day (midnight).
 */
export function startOfDay(date: string | Date | number): Date {
  const d = toDate(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Get the end of a day (23:59:59.999).
 */
export function endOfDay(date: string | Date | number): Date {
  const d = toDate(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Add days to a date.
 */
export function addDays(
  date: string | Date | number,
  days: number
): Date {
  const d = toDate(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Smart date format: "Today", "Yesterday", "Jan 15", etc.
 */
export function smartDate(date: string | Date | number): string {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  if (isWithinDays(date, 7)) return timeAgo(date, { maxUnit: 'day' });
  return formatShortDate(date);
}
