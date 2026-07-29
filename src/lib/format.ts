import type { Range } from "./forecastVerdicts";

/** "07:00" → "7 AM", "12:00" → "12 PM". Padded gives the table's "07 AM". */
export function formatHour(hour: string, padded = false): string {
  const hours24 = Number(hour.slice(0, 2));
  const period = hours24 < 12 ? "AM" : "PM";
  const display = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${padded ? String(display).padStart(2, "0") : display} ${period}`;
}

/** Inclusive label for a run of hours. A single hour renders as one time. */
export function formatInterval(hours: string[]): string {
  const first = formatHour(hours[0]);
  const last = formatHour(hours[hours.length - 1]);
  return first === last ? first : `${first} – ${last}`;
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function formatRange({ min, max }: Range): string {
  return min === max
    ? formatNumber(min)
    : `${formatNumber(min)}–${formatNumber(max)}`;
}

export function roundRange({ min, max }: Range): Range {
  return { min: Math.round(min), max: Math.round(max) };
}

export function formatRelativeTime(from: number, now: number): string {
  const minutes = Math.floor(Math.max(0, now - from) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}
