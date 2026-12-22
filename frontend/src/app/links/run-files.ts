export interface Count {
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
  tests: { back: Count | null; front: Count | null };
  tasks: { done: number; total: number };
  diff: { files: number; insertions: number; deletions: number } | null;
}

/** /run/selfie.json, written by scripts/fetch_selfie.py. The image is /run/<file>. */
export interface Selfie {
  file: string;
  takenAt: string;
}

/** The part of /actuator/info the page reads. `since` is "starting" until the app is ready. */
export interface AppInfo {
  live?: { since?: string };
}
