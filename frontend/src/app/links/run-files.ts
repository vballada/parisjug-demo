/** Static files produced by the CI (scripts/make_receipt.py, scripts/fetch_selfie.py), served under /run/. */
export interface Count {
  passed: number;
  total: number;
}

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

export interface Selfie {
  file: string;
  takenAt: string;
}

/** The part of /actuator/info the page reads; `since` is "starting" until the app is ready. */
export interface AppInfo {
  live?: { since?: string };
}
