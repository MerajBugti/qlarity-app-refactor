// components/CalculatorPanel.tsx
"use client";
import { useState } from "react";

export default function CalculatorPanel() {
  const [open, setOpen] = useState(false);
  const [display, setDisplay] = useState("0");
  const [memory, setMemory] = useState<number>(0);

  const write = (s: string) => setDisplay((d) => (d === "0" ? s : d + s));
  const clear = () => setDisplay("0");
  const back = () => setDisplay((d) => (d.length <= 1 ? "0" : d.slice(0, -1)));
  const setVal = (v: number) => setDisplay(String(v));

  const evalSafe = () => {
    try {
      // eslint-disable-next-line no-new-func
      const v = Function(`"use strict";return(${display.replace(/÷/g,"/").replace(/×/g,"*")});`)();
      return typeof v === "number" && isFinite(v) ? v : NaN;
    } catch { return NaN; }
  };
  const equals = () => { const v = evalSafe(); if (!isNaN(v)) setVal(v); };

  const ops = {
    pm: () => setVal(-evalSafe()),
    sqrt: () => setVal(Math.sqrt(evalSafe())),
    inv: () => setVal(1 / evalSafe()),
    add: () => write("+"),
    sub: () => write("-"),
    mul: () => write("×"),
    div: () => write("÷"),
    mplus: () => setMemory((m) => m + evalSafe()),
    mr: () => setVal(memory),
    mc: () => setMemory(0),
  };

  const Btn = (p: any) => (
    <button
      onClick={p.onClick}
      className="h-9 rounded-[3px] text-sm font-medium border border-gray-500 bg-white hover:bg-gray-100"
      title={p.title}
    >
      {p.children}
    </button>
  );

  return (
    <>
      <button onClick={() => setOpen(true)} className="px-2 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085] text-white">
        Calculator
      </button>

      {open && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          <div className="absolute bottom-20 right-6 pointer-events-auto w-72 rounded-[3px] border border-gray-600 bg-[#F7F7F7] shadow-2xl">
            <div className="flex items-center gap-2 p-2 border-b border-gray-500 bg-white">
              <input
                value={display}
                onChange={(e) => setDisplay(e.target.value)}
                className="flex-1 border border-gray-500 rounded-[3px] p-2 font-mono text-lg bg-white focus:outline-none"
              />
              <button onClick={() => setOpen(false)} className="text-sm text-gray-700 hover:text-black">✕</button>
            </div>
            <div className="p-2 grid grid-cols-4 gap-2">
              <Btn onClick={() => ops.mplus()}>M+</Btn>
              <Btn onClick={() => ops.mr()}>MR</Btn>
              <Btn onClick={() => ops.mc()}>MC</Btn>
              <Btn onClick={clear}>C</Btn>

              <Btn onClick={() => ops.pm()}>±</Btn>
              <Btn onClick={() => ops.sqrt()}>√x</Btn>
              <Btn onClick={() => ops.inv()}>1/x</Btn>
              <Btn onClick={() => ops.add()}>+</Btn>

              <Btn onClick={() => write("7")}>7</Btn>
              <Btn onClick={() => write("8")}>8</Btn>
              <Btn onClick={() => write("9")}>9</Btn>
              <Btn onClick={() => ops.mul()}>×</Btn>

              <Btn onClick={() => write("4")}>4</Btn>
              <Btn onClick={() => write("5")}>5</Btn>
              <Btn onClick={() => write("6")}>6</Btn>
              <Btn onClick={() => ops.sub()}>−</Btn>

              <Btn onClick={() => write("1")}>1</Btn>
              <Btn onClick={() => write("2")}>2</Btn>
              <Btn onClick={() => write("3")}>3</Btn>
              <Btn onClick={() => ops.div()}>÷</Btn>

              <Btn onClick={() => write("0")}>0</Btn>
              <Btn onClick={() => write(".")}>.</Btn>
              <Btn onClick={equals}>=</Btn>
              <Btn onClick={back}>⌫</Btn>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
