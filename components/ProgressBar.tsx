interface ProgressProps { current: number; total: number; }
export default function ProgressBar({ current, total }: ProgressProps) {
  const pct = Math.round((current / total) * 100);
  return (
    <div className="mb-4 w-full">
      <div className="flex justify-between text-xs text-gray-500 mb-1"><span>Question {current} / {total}</span><span>{pct}%</span></div>
      <div className="w-full h-2.5 bg-gray-200 rounded-full"><div className="h-2.5 bg-blue-600 rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
