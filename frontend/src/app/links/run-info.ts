/** Files written by the CI under /run/, and the live time of the app. They are outside the API contract. */

export interface TestCount {
  passed: number;
  total: number;
}

/** The fields of /run/receipt.json shown on the page (scripts/make_receipt.py). */
export interface Receipt {
  startedAt: string | null;
  commit: string;
  tests: { back: TestCount | null; front: TestCount | null };
  tasks: { done: number; total: number };
  diff: { files: number; insertions: number; deletions: number } | null;
}

/** /run/selfie.json (scripts/fetch_selfie.py): the image is at /run/<file>. */
export interface Selfie {
  file: string;
  takenAt: string;
}

/** /actuator/info: `since` is an ISO instant, or "starting". */
export interface AppInfo {
  live?: { since?: string };
}
