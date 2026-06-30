/** Format a number as Indian Rupees with Indian digit grouping. */
export function formatINR(value: number | undefined | null): string {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

/** Human-friendly date range, e.g. "12 Aug – 16 Aug 2026". */
export function formatDateRange(start: string, end: string): string {
  try {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return `${start} – ${end}`;
    const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
    const sStr = s.toLocaleDateString('en-IN', opts);
    const eStr = e.toLocaleDateString('en-IN', { ...opts, year: 'numeric' });
    return `${sStr} – ${eStr}`;
  } catch {
    return `${start} – ${end}`;
  }
}

/** Inclusive number of days between two ISO dates. Returns 0 if invalid. */
export function daysBetween(start: string, end: string): number {
  try {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 0;
  } catch {
    return 0;
  }
}
