"use client";
import { useEffect, useState } from "react";
export default function GlobalTimer() {
  const [value, setValue] = useState<string>("--:--");
  useEffect(() => {
    const read = () => { try { const s = localStorage.getItem("qb_timer_display") || "--:--"; setValue(s); } catch { setValue("--:--"); } };
    read(); const id = setInterval(read, 500); return () => clearInterval(id);
  }, []);
  return <span className="text-sm text-gray-500">Timer: <span className="font-mono text-red-500">{value}</span></span>;
}
