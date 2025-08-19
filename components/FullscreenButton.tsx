"use client";
export default function FullscreenButton({ targetId }: { targetId: string }){
  const toggle = async () => {
    const el = document.getElementById(targetId) || document.documentElement;
    if (!document.fullscreenElement) { await el.requestFullscreen?.(); }
    else { await document.exitFullscreen?.(); }
  };
  return <button onClick={toggle} className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200">Fullscreen</button>;
}