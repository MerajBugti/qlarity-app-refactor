export type QBStats = { used: number; correct: number; wrong: number; marked: boolean; lastResult?: "correct"|"wrong" };
export function readStats(): Record<number, QBStats> { if (typeof window === "undefined") return {}; try { return JSON.parse(localStorage.getItem("qb_stats") || "{}"); } catch { return {}; } }
export function writeStats(stats: Record<number, QBStats>) { if (typeof window !== "undefined") localStorage.setItem("qb_stats", JSON.stringify(stats)); }
export function updateResult(id: number, isCorrect: boolean) { const s = readStats(); const cur: QBStats = s[id] || { used: 0, correct: 0, wrong: 0, marked: false }; cur.used += 1; if (isCorrect) { cur.correct += 1; cur.lastResult = "correct"; } else { cur.wrong += 1; cur.lastResult = "wrong"; } s[id]=cur; writeStats(s); }
export function toggleMarked(id: number) { const s=readStats(); const cur: QBStats = s[id] || { used: 0, correct: 0, wrong: 0, marked: false }; cur.marked=!cur.marked; s[id]=cur; writeStats(s); }
export function isMarked(id: number) { const s=readStats(); return !!s[id]?.marked; }
