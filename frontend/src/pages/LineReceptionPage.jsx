import React, { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { FaBarcode, FaQrcode, FaRegHandshake, FaBoxes, FaIndustry, FaClipboardCheck } from "react-icons/fa";
import { useAppData } from "../contexts/AppDataContext";
import QrScannerModal from "../components/qr/QrScannerModal";
import StatusPill from "../components/ui/StatusPill";
import { formatFR } from "../data/date";
import userData from "../config/UserData.js";
import { addAuditEvent } from "../data/auditTrail";
import { associateOF, getWorkflow, markLineReceived } from "../data/workflowStore";

function parseRequestIdFromQr(raw) {
  const txt = String(raw || "").trim();
  if (!txt) return null;
  try {
    const obj = JSON.parse(txt);
    if (obj?.requestId) return String(obj.requestId);
  } catch {
    // ignore
  }

  // Try to find an ID-like token (ex: REQ-001 / DEM-00012 / etc.)
  const m = txt.match(/[A-Za-z]{2,8}-\d{2,}/);
  if (m?.[0]) return m[0];
  return txt;
}

export default function LineReceptionPage() {
  const { requests, getRequestById, getEquipmentByRef } = useAppData();
  const actorName = userData?.user?.username || userData?.user?.email || "Opérateur";

  const [scanOpen, setScanOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [ofInput, setOfInput] = useState("");
  const [scanOFOpen, setScanOFOpen] = useState(false);
  const [tick, setTick] = useState(0);

  const pending = useMemo(() => {
    return (requests || [])
      .filter((r) => r.status === "prêt" || r.status === "prete" || r.status === "ready")
      .map((r) => ({ r, wf: getWorkflow(r.id) }))
      .filter(({ wf }) => !wf.lineReceivedAt)
      .sort((a, b) => new Date(a.r.dateSouhaitee).getTime() - new Date(b.r.dateSouhaitee).getTime());
  }, [requests, tick]);

  const selected = selectedId ? getRequestById(selectedId) : null;
  const selectedWf = selected ? getWorkflow(selected.id) : null;

  const deliveredRefs = selected?.pickedEquipmentRefs || [];
  const deliveredItems = useMemo(
    () => deliveredRefs.map((ref) => getEquipmentByRef(ref)).filter(Boolean),
    [deliveredRefs, getEquipmentByRef]
  );

  const canSign = !!selected && !selectedWf?.lineReceivedAt;
  const canAssociate = !!selected && !!selectedWf?.lineReceivedAt && !selectedWf?.ofAssociatedAt;

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-[#790022]">Réception sur ligne</h1>
            <div className="text-gray-700 mt-1">Signer la réception + associer le chariot à un OF</div>
          </div>

          <button
            onClick={() => setScanOpen(true)}
            className="rounded-2xl px-5 py-3 bg-[#790022] hover:bg-[#9b0034] text-white font-extrabold shadow-sm transition inline-flex items-center gap-2 w-fit"
          >
            <FaQrcode />
            Scanner QR rapport
          </button>
        </div>

        {/* Liste des chariots en attente */}
        <div className="rounded-3xl bg-white/40 backdrop-blur-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-white/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#790022]/10 text-[#790022] flex items-center justify-center shadow-sm">
                <FaRegHandshake />
              </div>
              <div>
                <div className="font-extrabold text-gray-900">Chariots en attente de réception</div>
                <div className="text-sm text-gray-700 mt-1">Sélectionne un chariot, ou scanne le QR du rapport.</div>
              </div>
            </div>
            <StatusPill variant={pending.length ? "jaune" : "ok"}>{pending.length}</StatusPill>
          </div>

          <div className="px-4 pb-6 pt-4 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pending.map(({ r }) => (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`text-left rounded-2xl bg-white shadow-sm hover:shadow-lg transition cursor-pointer overflow-hidden transform hover:-translate-y-0.5 ${
                  selectedId === r.id ? "ring-2 ring-[#790022]" : ""
                }`}
              >
                <div className="h-1 bg-gradient-to-r from-[#790022] to-[#790022]/30" />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-lg font-extrabold text-[#790022]">{r.id}</div>
                      <div className="mt-1 text-sm text-gray-700 flex items-center gap-2">
                        <FaIndustry className="text-gray-500" />
                        <span className="font-semibold">{r.ligneProduction}</span>
                      </div>
                    </div>
                    <StatusPill variant={r.cartRef ? "bordeaux" : "gris"}>{r.cartRef || "Sans chariot"}</StatusPill>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <StatusPill variant="bordeaux">
                      <span className="inline-flex items-center gap-2">
                        <FaBoxes />
                        {(r.pickedEquipmentRefs || []).length}/{(r.requiredEquipmentRefs || []).length}
                      </span>
                    </StatusPill>
                    <div className="text-sm text-gray-700">Souhaitée {formatFR(r.dateSouhaitee, true)}</div>
                  </div>
                </div>
              </button>
            ))}
            {!pending.length ? (
              <div className="md:col-span-2 lg:col-span-3 rounded-2xl bg-white/70 shadow-sm p-8 text-center text-gray-600">
                Aucun chariot en attente 🎉
              </div>
            ) : null}
          </div>
        </div>

        {/* Détail sélection */}
        <div className="bg-white rounded-2xl shadow p-6 border">
          {!selected ? (
            <div className="text-gray-700">Scanne un QR ou sélectionne un chariot pour afficher le détail.</div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="text-2xl font-extrabold text-[#790022]">{selected.id}</div>
                  <div className="text-gray-700 mt-1">
                    {selected.ligneProduction} • Chariot {selected.cartRef || "-"}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {selectedWf?.lineReceivedAt ? (
                    <StatusPill variant="ok">Reçu {formatFR(selectedWf.lineReceivedAt, true)}</StatusPill>
                  ) : (
                    <StatusPill variant="jaune">En attente de signature</StatusPill>
                  )}
                  {selectedWf?.ofAssociatedAt ? <StatusPill variant="ok">OF associé</StatusPill> : <StatusPill variant="gris">OF non associé</StatusPill>}
                </div>
              </div>

              {/* Step 1: Sign */}
              <div className="rounded-2xl border p-4 bg-gray-50">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="font-extrabold text-gray-900">1) Signature de réception</div>
                  <button
                    disabled={!canSign}
                    onClick={() => {
                      if (!selected) return;
                      const next = markLineReceived(selected.id, { by: actorName });
                      addAuditEvent({
                        actorRole: "user",
                        actorName,
                        action: "line_received_signed",
                        requestId: selected.id,
                        cartRef: selected.cartRef || null
                      });
                      toast.success("Réception signée");
                      setTick((t) => t + 1);
                    }}
                    className={`px-6 py-3 rounded-xl font-semibold text-white transition inline-flex items-center gap-2 ${
                      canSign ? "bg-[#790022] hover:bg-[#9b0034] cursor-pointer" : "bg-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <FaClipboardCheck />
                    Je confirme la réception
                  </button>
                </div>
                <div className="text-sm text-gray-700 mt-2">
                  L'opérateur confirme que le chariot reçu correspond au rapport.
                </div>
              </div>

              {/* Step 2: OF */}
              <div className="rounded-2xl border p-4 bg-gray-50">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="font-extrabold text-gray-900">2) Association à un OF</div>
                  <StatusPill variant={selectedWf?.ofCode ? "ok" : "gris"}>{selectedWf?.ofCode || "-"}</StatusPill>
                </div>

                <div className="mt-3 grid md:grid-cols-[1fr_auto] gap-3">
                  <input
                    value={ofInput}
                    onChange={(e) => setOfInput(e.target.value)}
                    placeholder="Scanner ou saisir le code barre OF"
                    className="border border-gray-300 rounded-xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-[#790022]"
                    disabled={!canAssociate}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (!selected) return;
                        const ofCode = (ofInput || "").trim();
                        if (!ofCode) return toast.error("Saisis/scanne un OF");
                        associateOF(selected.id, { ofCode });
                        addAuditEvent({
                          actorRole: "user",
                          actorName,
                          action: "of_associated",
                          requestId: selected.id,
                          cartRef: selected.cartRef || null,
                          details: { ofCode }
                        });
                        toast.success("OF associé");
                        setOfInput("");
                      setTick((t) => t + 1);
                      }}
                      disabled={!canAssociate}
                      className={`px-5 py-3 rounded-xl font-semibold text-white transition ${
                        canAssociate ? "bg-[#790022] hover:bg-[#9b0034] cursor-pointer" : "bg-gray-400 cursor-not-allowed"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <FaBarcode />
                        Valider
                      </span>
                    </button>
                    <button
                      onClick={() => setScanOFOpen(true)}
                      disabled={!canAssociate}
                      className={`px-5 py-3 rounded-xl font-semibold transition inline-flex items-center gap-2 ${
                        canAssociate ? "bg-white hover:bg-gray-100 cursor-pointer" : "bg-white text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      <FaQrcode />
                      Scanner
                    </button>
                  </div>
                </div>

                {!selectedWf?.lineReceivedAt ? (
                  <div className="mt-2 text-sm text-gray-700">Signature requise avant association OF.</div>
                ) : null}
              </div>

              {/* Equipments */}
              <div className="rounded-2xl border p-4">
                <div className="font-extrabold text-gray-900 mb-3">Contenu livré</div>
                <div className="space-y-2">
                  {deliveredItems.map((e) => (
                    <div key={e.ref} className="flex items-center justify-between rounded-xl border p-3">
                      <div>
                        <div className="font-semibold">
                          {e.ref} <span className="font-normal text-gray-600">— {e.description}</span>
                        </div>
                      </div>
                      <StatusPill variant="ok">OK</StatusPill>
                    </div>
                  ))}
                  {!deliveredItems.length ? <div className="text-sm text-gray-600">Liste vide</div> : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <QrScannerModal
        isOpen={scanOpen}
        onClose={() => setScanOpen(false)}
        title="Scanner le QR du rapport"
        helperText="Le QR doit contenir l'identifiant de la demande (ou un JSON avec requestId)."
        onScan={(txt) => {
          const id = parseRequestIdFromQr(txt);
          if (!id) return;
          const r = getRequestById(id);
          if (!r) {
            toast.error("Demande introuvable à partir du QR");
            return;
          }
          setSelectedId(r.id);
          toast.success(`Demande ${r.id} sélectionnée`);
          setTick((t) => t + 1);
        }}
      />

      <QrScannerModal
        isOpen={scanOFOpen}
        onClose={() => setScanOFOpen(false)}
        title="Scanner le code OF"
        helperText="Si le scan n'est pas fiable, tu peux aussi saisir manuellement."
        onScan={(txt) => {
          setOfInput(String(txt || "").trim());
          toast.info("Code OF détecté (vérifie puis valide)");
        }}
      />
    </div>
  );
}
