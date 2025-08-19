// components/WarningBanner.tsx
"use client";

export default function WarningBanner({
  open,
  kind,
  title,
  desc,
  centered = false,
  showClose = false,
  onClose,
}: {
  open: boolean;
  kind: "danger" | "info";
  title: string;
  desc: string;
  centered?: boolean;
  showClose?: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  const bg = kind === "danger" ? "bg-red-600" : "bg-blue-600";

  return (
    <div className={`fixed z-40 top-16 ${centered ? "left-1/2 -translate-x-1/2" : "right-4"}`}>
      <div className="rounded-xl shadow-2xl overflow-hidden max-w-[640px] w-[92vw] sm:w-[640px]">
        <div className={`${bg} text-white px-4 py-2 font-semibold flex items-center justify-between`}>
          <span>{title}</span>
          {showClose && (
            <button
              onClick={onClose}
              className="ml-3 text-white/90 hover:text-white text-sm"
              aria-label="Dismiss"
              title="Dismiss"
            >
              ×
            </button>
          )}
        </div>
        <div className="bg-white text-gray-900 px-4 py-3">{desc}</div>
      </div>
    </div>
  );
}
