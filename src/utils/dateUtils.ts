/**
 * Date utilities — pure functions, no external date library needed.
 * All dates stored as ISO strings for serialization.
 */

const MS_PER_DAY = 86_400_000;
const MS_PER_WEEK = 7 * MS_PER_DAY;

/** Current date as ISO date string (YYYY-MM-DD) */
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Current datetime as ISO string */
export function now(): string {
  return new Date().toISOString();
}

/** Parse an ISO date string into a Date object (midnight UTC) */
export function parseDate(iso: string): Date {
  return new Date(iso);
}

/** Days between two ISO date strings */
export function daysBetween(a: string, b: string): number {
  const msA = parseDate(a).getTime();
  const msB = parseDate(b).getTime();
  return Math.abs(Math.round((msB - msA) / MS_PER_DAY));
}

/** Weeks between two ISO date strings (floored) */
export function weeksBetween(a: string, b: string): number {
  const msA = parseDate(a).getTime();
  const msB = parseDate(b).getTime();
  return Math.floor(Math.abs(msB - msA) / MS_PER_WEEK);
}

/** Is `date` the same calendar day as `other`? */
export function isSameDay(date: string, other: string): boolean {
  return date.slice(0, 10) === other.slice(0, 10);
}

/** Is `date` yesterday relative to `other`? */
export function isYesterday(date: string, other: string): boolean {
  const d = parseDate(date).getTime();
  const o = parseDate(other).getTime();
  const diff = o - d;
  return diff >= MS_PER_DAY && diff < 2 * MS_PER_DAY;
}

/** Add N days to an ISO date string */
export function addDays(iso: string, days: number): string {
  const d = parseDate(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Get the ISO week start (Monday) for a given date */
export function weekStart(iso: string): string {
  const d = parseDate(iso);
  const day = d.getDay(); // 0 = Sun
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().slice(0, 10);
}

/**
 * Group dates into week buckets keyed by week-start date.
 * Useful for computing weekly consistency.
 */
export function groupByWeek(dates: string[]): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const d of dates) {
    const ws = weekStart(d);
    if (!groups[ws]) groups[ws] = [];
    groups[ws].push(d);
  }
  return groups;
}

/** Get trailing N weeks of dates from a reference date */
export function trailingWeekRange(fromIso: string, weeks: number): { start: string; end: string } {
  const end = fromIso.slice(0, 10);
  const start = addDays(end, -(weeks * 7));
  return { start, end };
}

/**
 * Returns dates that fall within [start, end] (inclusive).
 */
export function filterDatesInRange(dates: string[], start: string, end: string): string[] {
  const s = parseDate(start).getTime();
  const e = parseDate(end).getTime();
  return dates.filter((d) => {
    const t = parseDate(d).getTime();
    return t >= s && t <= e;
  });
}
