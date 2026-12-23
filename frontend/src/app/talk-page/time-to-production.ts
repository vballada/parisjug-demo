import { Receipt } from './talk-page-data';

/** Jira writes "+0100", which not every browser parses: "+01:00" is read everywhere. */
function time(date: string | null): number {
  return date ? Date.parse(date.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')) : NaN;
}

/** From the start of the Epic to production: "12 min 04 s", "1 h 05 min", or null when unknown. */
export function timeToProduction(receipt: Receipt, liveSince: string | null): string | null {
  const live = time(liveSince);
  const end = Number.isNaN(live) ? time(receipt.builtAt) : live;
  const seconds = Math.round((end - time(receipt.startedAt)) / 1000);
  if (!(seconds >= 0)) return null;

  const two = (n: number) => String(n).padStart(2, '0');
  const minutes = Math.floor(seconds / 60);
  return minutes < 60
    ? `${minutes} min ${two(seconds % 60)} s`
    : `${Math.floor(minutes / 60)} h ${two(minutes % 60)} min`;
}
