"use client";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
type Note = { title: string; content: string };
export default function LibraryTab({ notes }: { notes: Note[] }) {
  const [highlights, setHighlights] = useState<string[]>(() => { if (typeof window === "undefined") return []; try { return JSON.parse(localStorage.getItem("qb_highlights") || "[]"); } catch { return []; } });
  useEffect(() => { if (typeof window !== "undefined") localStorage.setItem("qb_highlights", JSON.stringify(highlights)); }, [highlights]);
  const toggle = (key: string) => setHighlights(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-6">
      <h2 className="text-xl font-bold mb-4">High-Yield Library</h2>
      <div className="space-y-6">
        {notes.map((n, i) => {
          const active = highlights.includes(n.title);
          return (
            <div key={i} className="border-b pb-4">
              <div className="flex items-center justify-between"><h3 className="font-semibold">{n.title}</h3><button onClick={() => toggle(n.title)} className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200">{active ? "Unhighlight" : "Highlight"}</button></div>
              <div className={`prose prose-sm mt-2 ${active ? "bg-yellow-100 p-2 rounded" : ""}`}><ReactMarkdown>{n.content}</ReactMarkdown></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
