/** Parses an ISO date; Jira writes its offset without a colon (+0100), which Safari may refuse. */
export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "1 h 02 min 05 s", "42 min 10 s"; null when a date is missing or the end is before the start. */
export function duration(start: Date | null, end: Date | null): string | null {
  if (!start || !end || end < start) return null;
  const seconds = Math.floor((end.getTime() - start.getTime()) / 1000);
  const h = Math.floor(seconds / 3600);
  const min = Math.floor((seconds % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  const s = seconds % 60;
  if (h) return `${h} h ${pad(min)} min ${pad(s)} s`;
  return min ? `${min} min ${pad(s)} s` : `${s} s`;
}
