// components/QuestionCard.tsx
"use client";
import { useMemo, useState } from "react";

type Props = {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  showExplanation?: boolean;
  selected: number | null;            // controlled
  onSelect: (choice: number) => void; // controlled
  groupBox?: boolean;                 // NBME one-box style
};

export default function QuestionCard({
  question,
  options,
  selected,
  onSelect,
  showExplanation = false,
  correct,
  explanation,
  groupBox = false,
}: Props) {
  const [crossed, setCrossed] = useState<Set<number>>(new Set());
  const letters = useMemo(() => "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), []);

  const toggleCross = (i: number) =>
    setCrossed((s) => {
      const n = new Set(s);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });

  const Radio = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`w-10 shrink-0 flex items-center justify-center bg-gray-50`}
      title="Select"
    >
      <span className={`h-5 w-5 rounded-full border-2 ${on ? "border-gray-800 bg-gray-800" : "border-gray-500"}`} />
    </button>
  );

  const Row = (i: number, text: string, showDivider: boolean) => {
    const isSel = selected === i;
    const isCross = crossed.has(i);
    return (
      <div key={i} className={`${showDivider ? "border-t border-gray-200" : ""}`}>
        <div className={`flex items-stretch ${isSel ? "bg-blue-50" : "bg-white"}`}>
          <Radio on={isSel} onClick={() => onSelect(i)} />
          <button
            className={`flex-1 text-left p-4 ${isCross ? "line-through text-gray-400" : "text-gray-900"}`}
            onClick={() => toggleCross(i)}
            title="Cross/uncross option"
          >
            <span className="font-medium">{letters[i]}. </span>
            <span className="font-normal">{text}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="text-lg font-semibold mb-4">{question}</div>

      {groupBox ? (
        <div className="rounded-md border border-gray-200 overflow-hidden">
          {options.map((opt, i) => Row(i, opt, i !== 0))}
        </div>
      ) : (
        <div>{options.map((opt, i) => Row(i, opt, false))}</div>
      )}

      {showExplanation && selected !== null && (
        <div className="mt-5 border-t pt-4">
          <div className={`text-sm font-semibold ${selected === correct ? "text-green-700" : "text-red-700"}`}>
            {selected === correct ? "Correct" : "Incorrect"}
          </div>
          <div className="mt-2 text-sm whitespace-pre-wrap">{explanation}</div>
        </div>
      )}
    </div>
  );
}
