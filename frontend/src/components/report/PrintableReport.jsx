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
  const delivered = report.items || [];
  const retrieved = report.retrievedItems || report.itemsToRetrieve || report.retrieveItems || [];
  const pages = useMemo(() => chunk(delivered, 12), [delivered]);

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

          {idx === 0 && retrieved?.length ? (
            <div className="mt-6 border rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 font-bold">Équipements à récupérer de la ligne</div>
              <table className="w-full text-sm">
                <thead className="bg-[#790022] text-white">
                  <tr>
                    <th className="p-3 text-left">Ref</th>
                    <th className="p-3 text-left">Description</th>
                    <th className="p-3 text-left">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {retrieved.slice(0, 18).map((it, r) => (
                    <tr key={`${it.ref}-${r}`} className={r % 2 ? "bg-gray-50" : ""}>
                      <td className="p-3 font-semibold">{it.ref}</td>
                      <td className="p-3">{it.description || ""}</td>
                      <td className="p-3">À réceptionner</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {idx === pages.length - 1 ? (
            <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
              <div className="border rounded-xl p-4">
                <div className="font-bold">Signature outilleur</div>
                <div className="mt-3 h-10 border-b" />
                <div className="mt-2 text-xs text-gray-700">Nom + date/heure</div>
              </div>
              <div className="border rounded-xl p-4">
                <div className="font-bold">Signature opérateur (réception ligne)</div>
                <div className="mt-3 h-10 border-b" />
                <div className="mt-2 text-xs text-gray-700">Nom + date/heure</div>
              </div>

              <div className="border rounded-xl p-4 col-span-2">
                <div className="font-bold">Association OF</div>
                <div className="mt-3 grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <div className="text-xs text-gray-700">Code barre OF</div>
                    <div className="mt-2 h-10 border-b" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-700">OF (si déjà connu)</div>
                    <div className="mt-2 font-semibold">{report.ofCode || ""}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex items-center justify-between text-xs text-gray-700">
            <div>Horodatage : {formatFR(generatedAt, true)}</div>
            <div>Page {idx + 1} / {pages.length}</div>
          </div>
        </div>
      ))}
    </div>
  );
}