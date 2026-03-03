import React, { useMemo } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { formatFR } from "../../data/date";

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export default function PrintableReport({ report }) {
  const generatedAt = report.generatedAt || new Date().toISOString();
  const pages = useMemo(() => chunk(report.items || [], 12), [report.items]);

  return (
    <div className="bg-white text-black">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .page { page-break-after: always; }
          .page:last-child { page-break-after: auto; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      {pages.map((items, idx) => (
        <div key={idx} className="page p-8">
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-center gap-4">
              <img src="/fav.jpg" alt="Logo" className="w-16 h-16 object-contain" />
              <div>
                <div className="text-2xl font-extrabold text-[#790022]">Fiche d&apos;équipements de changement de format</div>
                <div className="text-sm text-gray-700">Généré le {formatFR(generatedAt, true)}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right text-xs text-gray-700">
                <div className="font-semibold">QR Rapport</div>
                <div className="truncate max-w-[220px]">{report.qrValue}</div>
              </div>
              <QRCodeCanvas value={report.qrValue} size={82} />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <div><span className="font-semibold">Numéro de la demande :</span> {report.requestId}</div>
              <div><span className="font-semibold">Demandeur :</span> {report.demandeur}</div>
              <div><span className="font-semibold">Date de la demande :</span> {formatFR(report.dateDemande, true)}</div>
            </div>
            <div className="space-y-1">
              <div><span className="font-semibold">Ligne de production :</span> {report.ligneProduction}</div>
              <div><span className="font-semibold">Numéro du chariot :</span> {report.cartRef}</div>
              <div><span className="font-semibold">Outilleur responsable :</span> {report.outilleurResponsable}</div>
            </div>
          </div>

          <div className="mt-6 border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[#790022] text-white">
                <tr>
                  <th className="p-3 text-left">Ref</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-left">Date fin de propreté</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, r) => (
                  <tr key={`${it.ref}-${r}`} className={r % 2 ? "bg-gray-50" : ""}>
                    <td className="p-3 font-semibold">{it.ref}</td>
                    <td className="p-3">{it.description}</td>
                    <td className="p-3">{formatFR(it.cleanUntil, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs text-gray-700">
            <div>Horodatage : {formatFR(generatedAt, true)}</div>
            <div>Page {idx + 1} / {pages.length}</div>
          </div>
        </div>
      ))}
    </div>
  );
}