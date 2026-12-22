/** Epoch milliseconds, or null when absent or not a date. Jira writes offsets without a colon (+0100). */
export function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const time = Date.parse(value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  return Number.isNaN(time) ? null : time;
}

const FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'medium' });

export function formatTime(time: number | null): string | null {
  return time === null ? null : FORMAT.format(time);
}

/** Time between two instants, or null when one is unknown or they are in the wrong order. */
export function formatDuration(from: number | null, to: number | null): string | null {
  if (from === null || to === null || to < from) return null;
  const seconds = Math.floor((to - from) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min ${seconds % 60} s`;
}
