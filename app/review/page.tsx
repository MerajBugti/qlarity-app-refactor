// app/test/run/page.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { questions } from "@/data/questions";
import QuestionCard from "@/components/QuestionCard";
import InTestTimer from "@/components/InTestTimer";
import LabsPanel from "@/components/LabsPanel";
import CalculatorPanel from "@/components/CalculatorPanel";
import FullscreenButton from "@/components/FullscreenButton";
import WarningBanner from "@/components/WarningBanner";
import { isMarked, toggleMarked, updateResult } from "@/components/qbLocal";

type Mode = "tutor" | "timed";
type Warn = "none" | "suspend" | "endblock" | "fiveleft" | "timeup";

const NBME = { blue: "#0E4B85", blueDk: "#0B3D6C", footer: "#0D365F" };

// ---------- helpers to persist/restore runs ----------
type StoredRun = {
  id: string;            // unique for this run
  createdAt: number;     // Date.now()
  status: "suspended" | "completed";
  ids: number[];
  idx: number;           // current question index
  answers: number[];     // -1 for unanswered
  mode: Mode;
  secsLeft: number;      // remaining seconds (timed only)
  score?: { correct: number; total: number };
};

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function readRuns(): StoredRun[] {
  try {
    const raw = localStorage.getItem("qb_tests");
    return raw ? (JSON.parse(raw) as StoredRun[]) : [];
  } catch {
    return [];
  }
}

function writeRuns(runs: StoredRun[]) {
  try {
    localStorage.setItem("qb_tests", JSON.stringify(runs));
  } catch {}
}

// -----------------------------------------------------

export default function RunTestPage() {
  const router = useRouter();
  const params = useSearchParams();

  // URL params
  const ids = (params.get("ids") || "")
    .split(",")
    .map((s) => parseInt(s, 10))
    .filter((n) => Number.isFinite(n));
  const mode = (params.get("mode") || "tutor") as Mode;
  const secsParam = parseInt(params.get("secs") || "0", 10) || 0;

  // Resume support
  const resumeId = params.get("resumeId") || null;

  // Questions
  const testQs = useMemo(() => {
    const arr = questions.filter((q) => ids.includes(q.id));
    return arr.length ? arr : questions.slice(0, 10);
  }, [ids]);
  const total = testQs.length;

  // Defaults
  const defaultSecs = mode === "timed" ? (secsParam || total * 90) : 0;

  // State
  const [answers, setAnswers] = useState<number[]>(() => Array(total).fill(-1));
  const [idx, setIdx] = useState(0);
  const [markedMap, setMarkedMap] = useState<Record<number, boolean>>({});
  const [zoom, setZoom] = useState(0);
  const [paused, setPaused] = useState(false);
  const [warn, setWarn] = useState<Warn>("none");
  const [timeLeft, setTimeLeft] = useState(defaultSecs);
  const [runId] = useState(() => resumeId || uid());
  const fiveLeftShown = useRef(false);

  // Load resume data (if any)
  useEffect(() => {
    if (!resumeId) return;
    const runs = readRuns();
    const r = runs.find((x) => x.id === resumeId);
    if (r) {
      if (r.ids.join(",") !== ids.join(",")) {
        // different set; ignore resume
        return;
      }
      setIdx(Math.min(r.idx, total - 1));
      setAnswers(r.answers.length === total ? r.answers : Array(total).fill(-1));
      if (mode === "timed") setTimeLeft(r.secsLeft || defaultSecs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId, total]);

  // Init marked flags
  useEffect(() => {
    const m: Record<number, boolean> = {};
    for (const q of testQs) m[q.id] = isMarked(q.id);
    setMarkedMap(m);
  }, [testQs]);

  // Tutor: hide header timer
  useEffect(() => {
    if (mode !== "timed") {
      try { localStorage.setItem("qb_timer_display", "--:--"); } catch {}
    }
  }, [mode]);

  // Select answer
  const selectAnswer = (choice: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = choice;
      return next;
    });
    const q = testQs[idx];
    if (q) updateResult(q.id, choice === q.correct);
  };

  // Navigation
  const jumpTo = (i: number) => {
    setIdx(i);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const next = () => {
    if (idx === total - 1) {
      // LAST question ➜ open End Block warning
      setWarn("endblock");
      return;
    }
    jumpTo(idx + 1);
  };
  const prev = () => jumpTo(Math.max(idx - 1, 0));

  // Finish -> Analysis
  const finishToAnalysis = () => {
    // Save last test for /review page
    try {
      localStorage.setItem("qb_last_ids", JSON.stringify(ids));
      localStorage.setItem("qb_last_answers", JSON.stringify(answers));
      localStorage.setItem("qb_timer_display", "--:--");
    } catch {}
    // Update tests list as completed
    const runs = readRuns();
    const correct = testQs.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0);
    const entry: StoredRun = {
      id: runId,
      createdAt: Date.now(),
      status: "completed",
      ids,
      idx,
      answers,
      mode,
      secsLeft: 0,
      score: { correct, total },
    };
    const others = runs.filter((r) => r.id !== runId);
    writeRuns([entry, ...others]);
    router.replace("/review");
  };

  // Suspend -> Previous Tests (no analysis)
  const suspendAndExit = () => {
    const runs = readRuns();
    const entry: StoredRun = {
      id: runId,
      createdAt: Date.now(),
      status: "suspended",
      ids,
      idx,
      answers,
      mode,
      secsLeft: mode === "timed" ? timeLeft : 0,
    };
    const others = runs.filter((r) => r.id !== runId);
    writeRuns([entry, ...others]);
    router.replace("/tests"); // Previous Tests page
  };

  const unanswered = answers.filter((a) => a === -1).length;
  const answered = total - unanswered;

  const q = testQs[idx];
  const baseFont = Math.max(14, 16 + 2 * zoom);
  const containerId = "test-container";

  return (
    <div id={containerId} className="h-screen flex bg-[#EEF3F9]">
      {/* LEFT strip */}
      <aside className="w-14 shrink-0 border-r bg-white overflow-y-auto">
        <div className="p-1">
          {testQs.map((_, i) => {
            const isCur = i === idx;
            const isAns = answers[i] !== -1;
            const isStar = markedMap[testQs[i].id];
            return (
              <button
                key={i}
                onClick={() => jumpTo(i)}
                className={`w-full h-8 my-1 rounded-sm border text-sm ${
                  isCur ? "border-blue-600 ring-1 ring-blue-200" : "border-gray-200"
                } ${isAns ? "bg-blue-50" : "bg-white"}`}
                title={`Item ${i + 1}`}
              >
                <div className="flex items-center justify-center gap-1">
                  <span className={`${isCur ? "text-blue-700 font-semibold" : "text-gray-700"}`}>{i + 1}</span>
                  {isStar && <span className="text-yellow-500">⚑</span>}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* RIGHT */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-40 text-white" style={{ backgroundColor: NBME.blue }}>
          <div className="flex items-center gap-3 px-3 py-2">
            <button
              onClick={() => {
                if (!q) return;
                toggleMarked(q.id);
                setMarkedMap((m) => ({ ...m, [q.id]: !m[q.id] }));
              }}
              className="px-3 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085]"
            >
              {q && markedMap[q.id] ? "✓ Marked" : "Mark"}
            </button>
            <button onClick={prev} className="px-3 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085]">◀ Previous</button>
            <button onClick={next} className="px-3 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085]">Next ▶</button>

            <div className="mx-3 w-px self-stretch bg-white/25" />

            <FullscreenButton targetId={containerId} />
            <LabsPanel />
            <CalculatorPanel />

            <div className="ml-1 flex items-center gap-1">
              <button onClick={() => setZoom((z) => Math.max(-1, z - 1))} className="px-2 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085]">A–</button>
              <button onClick={() => setZoom(0)} className="px-2 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085]">A</button>
              <button onClick={() => setZoom((z) => Math.min(4, z + 1))} className="px-2 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085]">A+</button>
              <button
                onClick={() => document.getElementById("test-container")?.classList.toggle("invert")}
                className="px-2 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085]"
              >
                Reverse
              </button>
            </div>
          </div>

          {/* Subheader */}
          <div className="px-3 py-1 text-sm" style={{ backgroundColor: NBME.blueDk }}>
            <div className="max-w-5xl mx-auto text-center">Item {idx + 1} of {total} • Block: 1 of 1</div>
          </div>
        </div>

        {/* Banners */}
        <WarningBanner
          open={warn === "fiveleft"}
          kind="info"
          title="5 minutes remaining"
          desc="You have 5 minutes left in this block."
          centered
          showClose
          onClose={() => setWarn("none")}
        />
        <WarningBanner
          open={warn === "timeup"}
          kind="danger"
          title="Time is up"
          desc="This block has ended."
          centered
          showClose={false}
          onClose={() => {}}
        />

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 pt-4 pb-32">
            {q ? (
              <div className="bg-white rounded-md border border-gray-200 shadow-sm p-6" style={{ fontSize: baseFont }}>
                <QuestionCard
                  key={q.id}
                  question={q.stem}
                  options={q.options}
                  selected={answers[idx] === -1 ? null : answers[idx]}
                  onSelect={selectAnswer}
                  explanation=""
                  correct={q.correct}
                  showExplanation={false}
                  groupBox
                />
              </div>
            ) : (
              <div className="bg-white rounded-md border p-6">No questions selected.</div>
            )}

            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={prev} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded">Previous</button>
                <button onClick={next} className="px-4 py-2 bg-[#205FA1] hover:bg-[#1a5085] text-white rounded">Next</button>
              </div>
              <div className="text-sm text-gray-600">{answered} / {total} answered</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="fixed bottom-0 left-14 right-0">
          <div className="px-4 py-2 text-white flex items-center justify-between" style={{ backgroundColor: NBME.footer }}>
            <div className="text-sm">
              {mode === "timed" ? <>Block Time Remaining: <strong className="font-mono">{fmt(timeLeft)}</strong></> : <>Tutor Mode</>}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setWarn("suspend")} className="px-3 py-2 rounded bg-[#F6C44F] hover:bg-[#e9b533] text-black">Suspend</button>
              <button onClick={() => setWarn("endblock")} className="px-3 py-2 rounded bg-[#D64545] hover:bg-[#bf3d3d]">End Block</button>
            </div>
          </div>
        </div>
      </div>

      {/* Timer */}
      {mode === "timed" && (
        <InTestTimer
          key={defaultSecs}                 // restart if secs changes
          initial={timeLeft}               // pick up resume remaining
          paused={paused}
          onTick={(sec) => {
            setTimeLeft(sec);
            try { localStorage.setItem("qb_timer_display", fmt(sec)); } catch {}
            if (!fiveLeftShown.current && sec <= 300 && sec > 0) {
              fiveLeftShown.current = true;
              setWarn("fiveleft");
            }
          }}
          onExpire={() => {
            setWarn("timeup");
            setTimeout(finishToAnalysis, 900);
          }}
        />
      )}

      {/* Confirms */}
      <Confirm
        open={warn === "endblock"}
        title="Warning - This block is incomplete!"
        body={
          <>
            <p className="mb-2 text-sm">Number of unanswered items in this block: <strong>{answers.filter(a => a === -1).length}</strong></p>
            <p className="text-sm">If you end this block you will not be able to return.</p>
          </>
        }
        primaryLabel="End Block"
        primaryKind="danger"
        onPrimary={finishToAnalysis}
        secondaryLabel="Remain in Block"
        onSecondary={() => setWarn("none")}
        onClose={() => setWarn("none")}
      />

      <Confirm
        open={warn === "suspend"}
        title="Suspend block?"
        body={<p className="text-sm">You can resume this block later from “Previous Tests”.</p>}
        primaryLabel="Suspend"
        primaryKind="warn"
        onPrimary={suspendAndExit}
        secondaryLabel="Cancel"
        onSecondary={() => setWarn("none")}
        onClose={() => setWarn("none")}
      />
    </div>
  );
}

function fmt(sec: number) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function Confirm(props: {
  open: boolean;
  title: string;
  body: React.ReactNode;
  primaryLabel: string;
  primaryKind: "danger" | "warn";
  onPrimary: () => void;
  secondaryLabel: string;
  onSecondary: () => void;
  onClose: () => void;
}) {
  if (!props.open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center" onClick={props.onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-[95vw] max-w-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className={`${props.primaryKind === "danger" ? "bg-red-600" : "bg-yellow-600"} text-white px-4 py-2 font-semibold`}>
          {props.title}
        </div>
        <div className="p-4 text-gray-900">{props.body}</div>
        <div className="px-4 pb-4 flex justify-end gap-2">
          <button onClick={props.onSecondary} className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-900">{props.secondaryLabel}</button>
          <button
            onClick={props.onPrimary}
            className={`px-3 py-2 rounded ${props.primaryKind === "danger" ? "bg-red-600 hover:bg-red-700 text-white" : "bg-yellow-500 hover:bg-yellow-600 text-black"}`}
          >
            {props.primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
