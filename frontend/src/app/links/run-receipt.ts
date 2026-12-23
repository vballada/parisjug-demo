/** The files the CI writes under /run/: scripts/make_receipt.py and scripts/fetch_selfie.py. */
export interface Count {
  passed: number;
  total: number;
}

export interface RunReceipt {
  epic: string | null;
  jiraKeys: string[];
  startedAt: string | null;
  builtAt: string;
  commit: string;
  pullRequests: number[];
  runUrl: string | null;
  tests: { back: Count | null; front: Count | null };
  tasks: { done: number; total: number };
  diff: { files: number; insertions: number; deletions: number } | null;
}

export interface Selfie {
  file: string;
  takenAt: string;
}

export interface Fact {
  label: string;
  value: string;
}

/** Jira writes +0100, without the colon that some browsers need. NaN when there is no usable date. */
function parseTime(date: string | null | undefined): number {
  return Date.parse((date ?? '').replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
}

/** From the start of the Epic to the page being live, or null when it is not known. */
export function timeToLive(receipt: RunReceipt, liveSince: string | null): string | null {
  const live = parseTime(liveSince);
  const end = Number.isNaN(live) ? parseTime(receipt.builtAt) : live;
  const seconds = Math.round((end - parseTime(receipt.startedAt)) / 1000);
  if (!(seconds >= 0)) return null;

  const two = (n: number) => String(n).padStart(2, '0');
  const minutes = Math.floor(seconds / 60);
  return minutes < 60
    ? `${minutes} min ${two(seconds % 60)} s`
    : `${Math.floor(minutes / 60)} h ${two(minutes % 60)} min`;
}

/** The facts of the run, without the missing ones. */
export function factsOf({ tests, tasks, pullRequests, diff, commit }: RunReceipt): Fact[] {
  const facts: [string, string | null | false][] = [
    ['Back-end tests passed', tests.back && `${tests.back.passed} / ${tests.back.total}`],
    ['Front-end tests passed', tests.front && `${tests.front.passed} / ${tests.front.total}`],
    ['Tasks done', tasks.total > 0 && `${tasks.done} / ${tasks.total}`],
    ['Pull requests', pullRequests.map((n) => `#${n}`).join(', ')],
    ['Size of the change', diff && `${diff.files} files, +${diff.insertions} −${diff.deletions}`],
    ['Commit', commit],
  ];
  return facts.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}
