// components/storage.ts
export type StoredRun = {
  id: string;
  createdAt: number;
  status: "completed" | "suspended";
  ids: string[];
  idx: number;
  answers: string[];
  mode: "timed" | "tutor";
  secsLeft?: number;
  score?: { correct: number; total: number };
};

const KEY = "qb_runs";

export function readRuns(): StoredRun[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredRun[]) : [];
  } catch {
    return [];
  }
}

export function writeRuns(runs: StoredRun[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(runs));
  } catch {
    // ignore
  }
}
