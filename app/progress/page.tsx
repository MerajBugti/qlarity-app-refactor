"use client";
import { useMemo } from "react";
import { questions } from "@/data/questions";
import { readStats } from "@/components/qbLocal";

type Row = { label: string; total: number; used: number; correct: number; wrong: number; accuracy: number; };

function SummaryCard({ title, value }: { title: string; value: string | number }) {
  return (<div className="bg-white rounded-2xl shadow p-4"><div className="text-xs text-gray-500">{title}</div><div className="text-2xl font-semibold">{value}</div></div>);
}

export default function ProgressPage() {
  const rows: Row[] = useMemo(() => {
    const s = readStats();
    const byDisc = new Map<string, { total: number; used: number; correct: number; wrong: number }>();
    for (const q of questions) {
      if (!byDisc.has(q.discipline)) byDisc.set(q.discipline, { total: 0, used: 0, correct: 0, wrong: 0 });
      const agg = byDisc.get(q.discipline)!;
      agg.total += 1;
      const st = (s as any)[q.id];
      if (st) {
        agg.used += st.used || 0;
        agg.correct += st.correct || 0;
        agg.wrong += st.wrong || 0;
      }
    }
    const list: Row[] = [];
    let totalUsed = 0, totalCorrect = 0, totalWrong = 0;
    for (const [disc, v] of byDisc) {
      const attempts = v.correct + v.wrong;
      const acc = attempts ? Math.round((v.correct / attempts) * 100) : 0;
      list.push({ label: disc, total: v.total, used: v.used, correct: v.correct, wrong: v.wrong, accuracy: acc });
      totalUsed += v.used; totalCorrect += v.correct; totalWrong += v.wrong;
    }
    list.sort((a, b) => a.accuracy - b.accuracy);
    const overallAttempts = totalCorrect + totalWrong;
    const overallAcc = overallAttempts ? Math.round((totalCorrect / overallAttempts) * 100) : 0;
    return [{ label: "Overall", total: questions.length, used: totalUsed, correct: totalCorrect, wrong: totalWrong, accuracy: overallAcc }, ...list];
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold">Progress & Analytics</h2>
      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard title="Total bank" value={questions.length} />
        <SummaryCard title="Attempted (any)" value={rows[0]?.used || 0} />
        <SummaryCard title="Correct (all-time)" value={rows[0]?.correct || 0} />
        <SummaryCard title="Accuracy" value={`${rows[0]?.accuracy || 0}%`} />
      </div>

      <div className="bg-white rounded-2xl shadow p-6">
        <div className="grid grid-cols-12 text-xs font-semibold text-gray-500 mb-2">
          <div className="col-span-3">Discipline</div>
          <div className="col-span-2 text-right">Total</div>
          <div className="col-span-2 text-right">Used</div>
          <div className="col-span-2 text-right">Correct</div>
          <div className="col-span-3 text-right">Accuracy</div>
        </div>
        <div className="space-y-3">
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-12 items-center">
              <div className="col-span-3 font-medium">{r.label}</div>
              <div className="col-span-2 text-right">{r.total}</div>
              <div className="col-span-2 text-right">{r.used}</div>
              <div className="col-span-2 text-right text-emerald-700">{r.correct}</div>
              <div className="col-span-3">
                <div className="flex items-center gap-2">
                  <div className="w-full h-2 bg-gray-200 rounded">
                    <div className="h-2 bg-blue-600 rounded" style={{ width: `${r.accuracy}%` }} />
                  </div>
                  <div className="w-10 text-right text-sm">{r.accuracy}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <a href="/test/new" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Create New Test</a>
        <a href="/review" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg">Review Tests</a>
      </div>
    </div>
  );
}
