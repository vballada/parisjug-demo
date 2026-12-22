/** Parses an ISO date, including Jira's offset without a colon (+0100), which Safari rejects. */
export function parseInstant(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "42 min 10 s", "1 h 05 min"; null when one end is unknown or the end is before the start. */
export function formatDuration(start: Date | null, end: Date | null): string | null {
  if (!start || !end || end < start) return null;
  const seconds = Math.floor((end.getTime() - start.getTime()) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ${pad(seconds % 60)} s`;
  return `${Math.floor(minutes / 60)} h ${pad(minutes % 60)} min`;
}
