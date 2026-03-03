import React, { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppData } from "../contexts/AppDataContext";
import PrintableReport from "../components/report/PrintableReport";

export default function ReportPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { getRequestById, getEquipmentByRef } = useAppData();
  const req = getRequestById(requestId);

  const report = useMemo(() => {
    if (!req) return null;
    const items = (req.pickedEquipmentRefs || [])
      .map((r) => getEquipmentByRef(r))
      .filter(Boolean)
      .map((e) => ({ ref: e.ref, description: e.description, cleanUntil: e.cleanUntil }));

    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    const qrValue = `${baseUrl}/report/${req.id}`;

    return {
      requestId: req.id,
      demandeur: req.demandeur,
      outilleurResponsable: req.outilleurResponsable,
      ligneProduction: req.ligneProduction,
      dateDemande: req.dateDemande,
      cartRef: req.cartRef || "—",
      items,
      generatedAt: new Date().toISOString(),
      qrValue
    };
  }, [req, getEquipmentByRef]);

  if (!report) {
    return (
      <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-8 border">
          <div className="text-2xl font-bold text-[#790022]">Rapport introuvable</div>
          <button onClick={() => navigate("/chariots")} className="mt-4 px-5 py-3 rounded-xl bg-[#790022] text-white font-semibold hover:bg-[#9b0034] transition cursor-pointer">
            Retour
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-3 no-print">
          <div>
            <h1 className="text-4xl font-extrabold text-[#790022]">Rapport {report.requestId}</h1>
            <div className="text-gray-700 mt-1">Impression avec pagination et QR</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/chariots/${report.requestId}`)}
              className="px-5 py-3 rounded-full bg-gray-100 hover:bg-gray-200 font-semibold transition cursor-pointer"
            >
              Retour
            </button>
            <button
              onClick={() => window.print()}
              className="px-5 py-3 rounded-full bg-[#790022] text-white font-semibold shadow hover:bg-[#9b0034] transition cursor-pointer"
            >
              Imprimer
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow border overflow-hidden">
          <PrintableReport report={report} />
        </div>
      </div>
    </div>
  );
}