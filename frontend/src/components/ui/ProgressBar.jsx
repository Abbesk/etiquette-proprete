import React from "react";

export default function ProgressBar({ value, max }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <div className="text-sm font-semibold text-gray-700">Progression</div>
        <div className="text-sm font-semibold text-gray-700">{value}/{max}</div>
      </div>
      <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
        <div className="h-3 bg-[#790022] rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}