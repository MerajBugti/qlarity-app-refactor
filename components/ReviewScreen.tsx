type Item = { id: number; correct: number; selected: number; stem: string; };
export default function ReviewScreen({ items }: { items: Item[] }) {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h2 className="text-xl font-bold">Review</h2>
      <div className="grid grid-cols-8 gap-2">
        {items.map((it, idx) => {
          const ok = it.selected === it.correct;
          const skipped = it.selected === -1;
          const color = skipped ? "bg-gray-400" : ok ? "bg-green-500" : "bg-red-500";
          return <div key={it.id} className={`${color} text-white rounded-md h-10 flex items-center justify-center`}>{idx+1}</div>;
        })}
      </div>
      <div className="space-y-4">
        {items.map((it) => (
          <div key={it.id} className="bg-white rounded-xl shadow p-4">
            <p className="font-semibold mb-2">Q{it.id}. {it.stem}</p>
            <p className="text-sm"><span className="font-semibold">Your answer:</span> {it.selected === -1 ? "Not answered" : String.fromCharCode(65 + it.selected)}</p>
            <p className="text-sm"><span className="font-semibold">Correct:</span> {String.fromCharCode(65 + it.correct)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
