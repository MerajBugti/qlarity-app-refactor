"use client";

import { useState, useEffect } from "react";
import { readRuns, writeRuns, StoredRun } from "@/components/storage";
import { sampleQs } from "@/components/sampleQs";

export default function RunPage() {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [warn, setWarn] = useState<"none" | "end" | "suspend" | "timeup">("none");
  const [timeLeft, setTimeLeft] = useState(90 * sampleQs.length); // example timed test
  const [mode, setMode] = useState<"timed" | "tutor">("timed");

  const runId = "run_" + Date.now();
  const ids = sampleQs.map((q) => q.id);
  const testQs = sampleQs;

  // Timer
  useEffect(() => {
    if (mode !== "timed" || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setWarn("timeup");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, timeLeft]);

  // Answer select
  const selectAnswer = (ans: string) => {
    const newAns = [...answers];
    newAns[idx] = ans;
    setAnswers(newAns);
  };

  // Navigation
  const nextQuestion = () => {
    if (idx === testQs.length - 1) {
      setWarn("end");
    } else {
      setIdx(idx + 1);
    }
  };

  const prevQuestion = () => {
    if (idx > 0) setIdx(idx - 1);
  };

  // End test
  const finishToAnalysis = () => {
    try {
      localStorage.setItem("qb_last_ids", JSON.stringify(ids));
      localStorage.setItem("qb_last_answers", JSON.stringify(answers));
    } catch {}

    const runs = readRuns();
    const correct = testQs.reduce(
      (acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0),
      0
    );
    const entry: StoredRun = {
      id: runId,
      createdAt: Date.now(),
      status: "completed",
      ids,
      idx,
      answers,
      mode,
      secsLeft: 0,
      score: { correct, total: testQs.length },
    };
    writeRuns([entry, ...runs.filter((r) => r.id !== runId)]);

    setWarn("none");
    window.location.href = "/review";
  };

  // Suspend test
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
      secsLeft: timeLeft,
    };
    writeRuns([entry, ...runs.filter((r) => r.id !== runId)]);

    setWarn("none");
    window.location.href = "/tests";
  };

  // Render timer
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const q = testQs[idx];

  return (
    <div className="p-6">
      <header className="flex justify-between items-center border-b pb-2 mb-4">
        <h1 className="font-bold">Qlarity Test Run</h1>
        {mode === "timed" && (
          <div className="text-red-600 font-mono">{formatTime(timeLeft)}</div>
        )}
      </header>

      {/* Question */}
      <div>
        <p className="mb-4 font-medium">{q.stem}</p>
        <div className="space-y-2">
          {q.options.map((opt, i) => (
            <label
              key={i}
              className={`block p-2 border rounded cursor-pointer ${
                answers[idx] === opt ? "bg-blue-100 border-blue-500" : ""
              }`}
            >
              <input
                type="radio"
                name={`q-${idx}`}
                className="mr-2"
                checked={answers[idx] === opt}
                onChange={() => selectAnswer(opt)}
              />
              {opt}
            </label>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <button
          onClick={prevQuestion}
          disabled={idx === 0}
          className="px-4 py-2 border rounded"
        >
          Previous
        </button>
        <button
          onClick={nextQuestion}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          {idx === testQs.length - 1 ? "End Block" : "Next"}
        </button>
      </div>

      {/* Suspend / End controls */}
      <div className="flex gap-4 mt-6">
        <button
          onClick={() => setWarn("suspend")}
          className="px-3 py-2 border rounded text-yellow-600"
        >
          Suspend
        </button>
        <button
          onClick={() => setWarn("end")}
          className="px-3 py-2 border rounded text-red-600"
        >
          End Test
        </button>
      </div>

      {/* Warning Box */}
      {warn !== "none" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-6 rounded max-w-md w-full text-center shadow-lg">
            {warn === "end" && (
              <>
                <h2 className="font-bold mb-2">End Test?</h2>
                <p className="mb-4">Are you sure you want to end this block?</p>
                <div className="flex justify-center gap-4">
                  <button
                    onClick={finishToAnalysis}
                    className="bg-red-600 text-white px-4 py-2 rounded"
                  >
                    End Test
                  </button>
                  <button
                    onClick={() => setWarn("none")}
                    className="px-4 py-2 border rounded"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
            {warn === "suspend" && (
              <>
                <h2 className="font-bold mb-2">Suspend Test?</h2>
                <p className="mb-4">You can resume later from Previous Tests.</p>
                <div className="flex justify-center gap-4">
                  <button
                    onClick={suspendAndExit}
                    className="bg-yellow-600 text-white px-4 py-2 rounded"
                  >
                    Suspend Test
                  </button>
                  <button
                    onClick={() => setWarn("none")}
                    className="px-4 py-2 border rounded"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
            {warn === "timeup" && (
              <>
                <h2 className="font-bold mb-2 text-red-600">Time is Up!</h2>
                <p className="mb-4">This block will now be submitted.</p>
                <button
                  onClick={finishToAnalysis}
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Continue
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
