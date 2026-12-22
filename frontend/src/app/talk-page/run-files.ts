/** /run/selfie.json, written by scripts/fetch_selfie.py. The image is /run/<file>. */
export interface Selfie {
  file: string;
  takenAt: string;
}

export interface TestCount {
  passed: number;
  total: number;
}

/** /run/receipt.json, written by scripts/make_receipt.py. */
export interface Receipt {
  epic: string | null;
  jiraKeys: string[];
  startedAt: string | null;
  builtAt: string;
  commit: string;
  pullRequests: number[];
  runUrl: string | null;
  tests: { back: TestCount | null; front: TestCount | null };
  tasks: { done: number; total: number };
  diff: { files: number; insertions: number; deletions: number } | null;
}

/** The part of /actuator/info this page reads. `since` is an ISO instant, or "starting". */
export interface AppInfo {
  live?: { since?: string };
}

/** Reads an ISO or a Jira date (offset without a colon: +0100). Not a date: null. */
export function toDate(value: string | null | undefined): Date | null {
  const date = new Date((value ?? '').replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  return Number.isNaN(date.getTime()) ? null : date;
}
