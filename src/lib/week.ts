import { getISOWeek, getISOWeekYear } from "date-fns";

/**
 * Returns an ISO week string like "2026-W34" for a given date (or today).
 */
export function toWeekString(date: Date | string = new Date()): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const year = getISOWeekYear(d);
  const week = getISOWeek(d);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function currentWeekString(): string {
  return toWeekString(new Date());
}

export function todayDateString(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
