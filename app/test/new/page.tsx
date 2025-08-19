"use client";
import { useMemo, useState } from "react";
import { questions } from "@/data/questions";
import { readStats } from "@/components/qbLocal";
import { useRouter } from "next/navigation";

const DISC = ["OBGYN","Medicine","Surgery","Pediatrics","Psych"] as const;
type Pool = "ALL"|"UNUSED"|"USED"|"WRONG"|"MARKED";
type Mode = "tutor"|"timed";

export default function CreateTestPage(){
  const router = useRouter();
  const [count,setCount]=useState(10);
  const [pool,setPool]=useState<Pool>("ALL");
  const [disciplines,setDisciplines]=useState<string[]>([]);
  const [mode,setMode]=useState<Mode>("tutor");
  const filtered = useMemo(()=>{
    const stats = readStats();
    let ids = questions.map(q=>q.id);
    if(pool==="UNUSED") ids=ids.filter(id=>!stats[id]?.used);
    if(pool==="USED") ids=ids.filter(id=>stats[id]?.used);
    if(pool==="WRONG") ids=ids.filter(id=>(stats[id]?.wrong||0)>0);
    if(pool==="MARKED") ids=ids.filter(id=>stats[id]?.marked);
    let poolQs = questions.filter(q=>ids.includes(q.id));
    if(disciplines.length) poolQs = poolQs.filter(q=>disciplines.includes(q.discipline));
    return poolQs;
  },[pool,disciplines]);
  const startTest = ()=>{
    const shuf=[...filtered].sort(()=>Math.random()-0.5);
    const chosen=shuf.slice(0,Math.max(1,Math.min(count,filtered.length)));
    const ids=chosen.map(q=>q.id).join(",");
    const secs = mode==="timed" ? Math.max(1, Math.min(count, filtered.length))*90 : 0;
    const url = `/test/run?ids=${ids}&mode=${mode}${mode==="timed"?`&secs=${secs}`:""}`;
    router.push(url);
  };
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-6 space-y-6">
      <h2 className="text-xl font-bold">Create Test</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <div><label className="block text-sm text-gray-600 mb-1">Number of questions</label><input type="number" min={1} max={200} value={count} onChange={(e)=>setCount(parseInt(e.target.value||"1",10))} className="w-full border rounded-lg p-2"/></div>
        <div><label className="block text-sm text-gray-600 mb-1">Question pool</label><select value={pool} onChange={(e)=>setPool(e.target.value as Pool)} className="w-full border rounded-lg p-2"><option value="ALL">All</option><option value="UNUSED">Unused</option><option value="USED">Used</option><option value="WRONG">Wrongs</option><option value="MARKED">Marked</option></select></div>
      </div>
      <div><label className="block text-sm text-gray-600 mb-2">Disciplines</label><div className="flex flex-wrap gap-2">{DISC.map(d=>{const on=disciplines.includes(d);return (<button key={d} onClick={()=>setDisciplines(prev=>on?prev.filter(x=>x!==d):[...prev,d])} className={`px-3 py-1 rounded-lg border ${on?"bg-blue-600 text-white border-blue-600":"bg-gray-50 hover:bg-gray-100"}`}>{d}</button>)})}</div></div>
      <div><label className="block text-sm text-gray-600 mb-2">Mode</label><div className="flex gap-2"><button onClick={()=>setMode("tutor")} className={`px-3 py-1 rounded-lg border ${mode==="tutor"?"bg-blue-600 text-white border-blue-600":"bg-gray-50 hover:bg-gray-100"}`}>Tutor (explanations on)</button><button onClick={()=>setMode("timed")} className={`px-3 py-1 rounded-lg border ${mode==="timed"?"bg-blue-600 text-white border-blue-600":"bg-gray-50 hover:bg-gray-100"}`}>Timed (90s per Q)</button></div>{mode==="timed" && <p className="text-xs text-gray-500 mt-1">Total time = 90 sec Ã— questions</p>}</div>
      <div className="flex items-center justify-between text-sm text-gray-600"><span>Available: <strong>{filtered.length}</strong></span><span>Will select: <strong>{Math.min(count, filtered.length)}</strong></span></div>
      <div className="flex gap-3"><button onClick={startTest} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Start Test</button><a href="/" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg">Back Home</a></div>
    </div>
  );
}
