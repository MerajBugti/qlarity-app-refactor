// components/LabsPanel.tsx
"use client";
import { useState } from "react";

type Row = { n: string; v: string };
const Sec = ({ title, rows }: { title: string; rows: Row[] }) => (
  <div className="mb-3">
    <div className="text-[13px] font-semibold text-[#0E4B85] mb-1">{title}</div>
    <div className="border border-gray-400 bg-white">
      {rows.map((r, i) => (
        <div key={i} className="flex text-[13px]">
          <div className="w-2/3 px-2 py-1 border-r border-gray-300">{r.n}</div>
          <div className="w-1/3 px-2 py-1">{r.v}</div>
        </div>
      ))}
    </div>
  </div>
);

export default function LabsPanel() {
  const [open, setOpen] = useState(false);

  const CBC: Row[] = [
    { n: "WBC", v: "4.0–11.0 ×10³/µL" },
    { n: "Hemoglobin (M/F)", v: "13.5–17.5 / 12–16 g/dL" },
    { n: "Hematocrit (M/F)", v: "41–53% / 36–46%" },
    { n: "Platelets", v: "150–400 ×10³/µL" },
    { n: "MCV", v: "80–100 fL" },
  ];
  const BMP: Row[] = [
    { n: "Na⁺", v: "135–145 mEq/L" },
    { n: "K⁺", v: "3.5–5.0 mEq/L" },
    { n: "Cl⁻", v: "98–106 mEq/L" },
    { n: "HCO₃⁻", v: "22–28 mEq/L" },
    { n: "BUN", v: "7–20 mg/dL" },
    { n: "Creatinine", v: "0.6–1.3 mg/dL" },
    { n: "Glucose (fasting)", v: "70–99 mg/dL" },
    { n: "Ca²⁺", v: "8.5–10.5 mg/dL" },
    { n: "Mg²⁺", v: "1.7–2.2 mg/dL" },
    { n: "PO₄³⁻", v: "2.5–4.5 mg/dL" },
  ];
  const LFT: Row[] = [
    { n: "AST/ALT", v: "< 40 IU/L" },
    { n: "Alk Phos", v: "44–147 IU/L" },
    { n: "Total bilirubin", v: "0.1–1.2 mg/dL" },
    { n: "Albumin", v: "3.5–5.0 g/dL" },
    { n: "INR", v: "~1.0 (no anticoag.)" },
  ];
  const ABG: Row[] = [
    { n: "pH", v: "7.35–7.45" },
    { n: "PaCO₂", v: "35–45 mmHg" },
    { n: "PaO₂", v: "80–100 mmHg" },
    { n: "HCO₃⁻", v: "22–26 mEq/L" },
    { n: "O₂ Sat", v: "95–100%" },
  ];
  const CSF: Row[] = [
    { n: "Opening pressure", v: "10–20 cm H₂O" },
    { n: "Cells (normal)", v: "0–5 lymphs/µL" },
    { n: "Protein", v: "15–45 mg/dL" },
    { n: "Glucose", v: "45–80 mg/dL (~2/3 serum)" },
  ];

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} className="px-2 py-1 rounded bg-[#205FA1] hover:bg-[#1a5085] text-white">
        Lab Values
      </button>

      {open && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          <div className="absolute top-24 right-6 w-[560px] max-h-[70vh] overflow-auto bg-white border border-gray-500 shadow-2xl rounded-[4px] p-3 pointer-events-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold text-[#0E4B85]">Common Lab Values</div>
              <button onClick={() => setOpen(false)} className="text-sm text-gray-700 hover:text-black">✕</button>
            </div>
            <Sec title="Complete Blood Count" rows={CBC} />
            <Sec title="Basic Metabolic Panel" rows={BMP} />
            <Sec title="Liver Panel" rows={LFT} />
            <Sec title="Arterial Blood Gas" rows={ABG} />
            <Sec title="CSF Reference" rows={CSF} />
          </div>
        </div>
      )}
    </>
  );
}
