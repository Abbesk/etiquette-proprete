import React from "react";

export default function StatusPill({ variant, children }) {
  const map = {
    ok: "bg-emerald-100 text-emerald-800 border-emerald-200",
    jaune: "bg-yellow-100 text-yellow-900 border-yellow-200",
    rouge: "bg-red-100 text-red-800 border-red-200",
    gris: "bg-gray-100 text-gray-800 border-gray-200",
    bordeaux: "bg-[#790022]/10 text-[#790022] border-[#790022]/20"
  };
  const cls = map[variant] || map.gris;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold ${cls}`}>
      {children}
    </span>
  );
}