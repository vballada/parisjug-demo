/** Mirrors the TalkLink schema of api/openapi.yaml. */
export interface TalkLink {
  label: string;
  url: string;
}

export interface Passed {
  passed: number;
  total: number;
}

/** /run/receipt.json, written by scripts/make_receipt.py: the fields this page reads. */
export interface Receipt {
  startedAt: string | null;
  builtAt: string;
  pullRequests: number[];
  tests: { back: Passed | null; front: Passed | null };
  tasks: { done: number; total: number };
  diff: { files: number; insertions: number; deletions: number } | null;
}

/** /run/selfie.json, written by scripts/fetch_selfie.py. */
export interface Selfie {
  file: string;
  takenAt: string;
}
