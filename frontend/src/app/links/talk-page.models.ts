/** Mirrors the TalkLink schema of api/openapi.yaml. */
export interface TalkLink {
  id: string;
  title: string;
  url: string;
  /** Display order, ascending (the API already sorts by it). */
  position: number;
}

/** Mirrors the TestCount schema of api/openapi.yaml. */
export interface TestCount {
  passed: number;
  total: number;
}

/** Mirrors the RunReceipt schema of api/openapi.yaml (written by scripts/make_receipt.py). */
export interface RunReceipt {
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

/** Mirrors the Selfie schema of api/openapi.yaml (written by scripts/fetch_selfie.py). */
export interface Selfie {
  /** Image file name, served at /run/{file}. */
  file: string;
  takenAt: string;
}

/** Mirrors the AppInfo schema of api/openapi.yaml (only the fields the front reads). */
export interface AppInfo {
  live?: { since?: string };
  deploy?: { commit?: string };
}
