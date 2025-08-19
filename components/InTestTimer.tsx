// components/InTestTimer.tsx
"use client";
import { useEffect, useRef, useState } from "react";

export default function InTestTimer({
  initial, paused, onTick, onExpire,
}: {
  initial: number;
  paused: boolean;
  onTick?: (sec: number) => void;
  onExpire: () => void;
}) {
  const [sec, setSec] = useState(initial);
  const tick = useRef<number | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    if (paused) { if (tick.current) clearInterval(tick.current as any); tick.current = null; return; }
    if (!tick.current) tick.current = window.setInterval(() => setSec((s) => Math.max(0, s - 1)), 1000) as any;
    return () => { if (tick.current) clearInterval(tick.current as any); tick.current = null; };
  }, [paused]);

  useEffect(() => {
    onTick?.(sec);
    if (sec === 0 && !fired.current) { fired.current = true; onExpire(); }
  }, [sec, onTick, onExpire]);

  return null;
}
