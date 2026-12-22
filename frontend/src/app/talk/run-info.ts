/** Counts of one test suite in the receipt. */
export interface TestCounts {
  passed: number;
  total: number;
}

/** The fields the page reads in /run/receipt.json, written by scripts/make_receipt.py. */
export interface Receipt {
  epic: string | null;
  jiraKeys: string[];
  startedAt: string | null;
  commit: string;
  pullRequests: number[];
  runUrl: string | null;
  tests: { back: TestCounts | null; front: TestCounts | null };
}

/** /run/selfie.json, written by scripts/fetch_selfie.py. The file is relative to /run/. */
export interface Selfie {
  file: string;
  takenAt: string;
}

/** The part of /actuator/info the page reads. "since" is "starting" until the app is ready. */
export interface AppInfo {
  live?: { since: string };
}
