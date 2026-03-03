import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaQrcode, FaPlus, FaTrashAlt, FaShoppingCart, FaBoxes, FaPrint } from "react-icons/fa";
import { useAppData } from "../contexts/AppDataContext";
import QrScannerModal from "../components/qr/QrScannerModal";
import ConfirmModal from "../components/Utils/ConfirmModal";
import StatusPill from "../components/ui/StatusPill";
import ProgressBar from "../components/ui/ProgressBar";
import { daysRemaining, formatFR, alertLevel } from "../data/date";

export default function CartPreparationPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const {
    getCartByRef,
    getEquipmentByRef,
    getRequestById,
    assignCart,
    addEquipmentToRequest,
    removeEquipmentFromRequest,
    markRequestDone
  } = useAppData();

  const req = getRequestById(requestId);

  const [cartInput, setCartInput] = useState("");
  const [equipInput, setEquipInput] = useState("");
  const [scanCartOpen, setScanCartOpen] = useState(false);
  const [scanEquipOpen, setScanEquipOpen] = useState(false);

  const [confirmAssignOpen, setConfirmAssignOpen] = useState(false);
  const [confirmBlockedOpen, setConfirmBlockedOpen] = useState(false);
  const [blockedMsg, setBlockedMsg] = useState("");

  if (!req) {
    return (
      <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-8 border">
          <div className="text-2xl font-bold text-[#790022]">Demande introuvable</div>
          <button
            onClick={() => navigate("/chariots")}
            className="mt-4 px-5 py-3 rounded-xl bg-[#790022] text-white font-semibold hover:bg-[#9b0034] transition cursor-pointer"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  const required = req.requiredEquipmentRefs || [];
  const picked = req.pickedEquipmentRefs || [];
  const total = required.length;

  const itemsRequired = useMemo(
    () => required.map((r) => getEquipmentByRef(r)).filter(Boolean),
    [required, getEquipmentByRef]
  );

  const itemsPicked = useMemo(
    () => picked.map((r) => getEquipmentByRef(r)).filter(Boolean),
    [picked, getEquipmentByRef]
  );

  const canAdd = (equipmentRef) => {
    const eq = getEquipmentByRef(equipmentRef);
    if (!eq) return { ok: false, msg: "Référence équipement inconnue" };
    if (!required.includes(equipmentRef)) return { ok: false, msg: "Cette pièce n’est pas demandée pour ce chariot" };
    if (picked.includes(equipmentRef)) return { ok: false, msg: "Pièce déjà ajoutée" };
    const remaining = daysRemaining(eq.cleanUntil);
    if (remaining !== null && remaining < 3) {
      return { ok: false, msg: "Délai de nettoyage conforme à la préparation du chariot = 3j, veuillez nettoyer la pièce" };
    }
    return { ok: true, msg: "" };
  };

  const handleAssignCart = (refRaw) => {
    const ref = (refRaw || "").trim();
    if (!ref) return;
    const c = getCartByRef(ref);
    if (!c) return toast.error("Chariot inconnu");
    if (c.status !== "disponible") return toast.error("Chariot non disponible");
    setCartInput(ref);
    setConfirmAssignOpen(true);
  };

  const handleAddEquipment = (refRaw) => {
    const ref = (refRaw || "").trim();
    if (!ref) return;
    const verdict = canAdd(ref);
    if (!verdict.ok) {
      setBlockedMsg(verdict.msg);
      setConfirmBlockedOpen(true);
      return;
    }
    addEquipmentToRequest(req.id, ref);
    toast.success("Pièce ajoutée");
    setEquipInput("");
  };

  const allDone = picked.length === total && total > 0;

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-[#790022]">Préparation {req.id}</h1>
            <div className="text-gray-700 mt-1">
              {req.ligneProduction} • Demandeur {req.demandeur} • Souhaitée {formatFR(req.dateSouhaitee, true)}
            </div>
          </div>
          <button
            onClick={() => navigate("/chariots")}
            className="px-5 py-3 rounded-full bg-gray-100 hover:bg-gray-200 font-semibold transition cursor-pointer"
          >
            Retour
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow p-5 border space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-lg font-bold text-gray-900">Chariot</div>
            <StatusPill variant={req.cartRef ? "bordeaux" : "jaune"}>
              <span className="inline-flex items-center gap-2">
                <FaShoppingCart />
                {req.cartRef ? req.cartRef : "À assigner"}
              </span>
            </StatusPill>
          </div>

          {!req.cartRef ? (
            <div className="grid md:grid-cols-[1fr_auto] gap-3">
              <input
                value={cartInput}
                onChange={(e) => setCartInput(e.target.value)}
                placeholder="Saisir ou scanner la référence chariot (ex: CRT-001)"
                className="border border-gray-300 rounded-xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-[#790022]"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => handleAssignCart(cartInput)}
                  className="px-5 py-3 rounded-xl bg-[#790022] text-white font-semibold hover:bg-[#9b0034] transition cursor-pointer"
                >
                  Assigner
                </button>
                <button
                  onClick={() => setScanCartOpen(true)}
                  className="px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold transition cursor-pointer inline-flex items-center gap-2"
                >
                  <FaQrcode />
                  Scanner
                </button>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-700">
              Statut : <StatusPill variant="bordeaux">{req.status}</StatusPill>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-5 border space-y-5">
          <div className="flex items-center justify-between">
            <div className="text-lg font-bold text-gray-900">Équipements</div>
            <StatusPill variant="bordeaux">
              <span className="inline-flex items-center gap-2">
                <FaBoxes />
                {picked.length}/{total}
              </span>
            </StatusPill>
          </div>

          <ProgressBar value={picked.length} max={total} />

          <div className="grid md:grid-cols-[1fr_auto] gap-3">
            <input
              value={equipInput}
              onChange={(e) => setEquipInput(e.target.value)}
              placeholder="Scanner ou saisir la référence équipement (ex: EQP-0001)"
              className="border border-gray-300 rounded-xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-[#790022]"
              disabled={!req.cartRef}
            />
            <div className="flex gap-2">
              <button
                onClick={() => handleAddEquipment(equipInput)}
                disabled={!req.cartRef}
                className={`px-5 py-3 rounded-xl font-semibold text-white transition ${
                  req.cartRef ? "bg-[#790022] hover:bg-[#9b0034] cursor-pointer" : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <FaPlus />
                  Ajouter
                </span>
              </button>
              <button
                onClick={() => setScanEquipOpen(true)}
                disabled={!req.cartRef}
                className={`px-5 py-3 rounded-xl font-semibold transition inline-flex items-center gap-2 ${
                  req.cartRef ? "bg-gray-100 hover:bg-gray-200 cursor-pointer" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                <FaQrcode />
                Scanner
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border p-4">
              <div className="font-bold text-gray-900 mb-3">Demandées</div>
              <div className="space-y-2">
                {itemsRequired.map((e) => {
                  const done = picked.includes(e.ref);
                  const lvl = alertLevel(e.cleanUntil);
                  return (
                    <div key={e.ref} className="flex items-center justify-between rounded-xl border p-3">
                      <div>
                        <div className="font-semibold">
                          {e.ref} <span className="font-normal text-gray-600">— {e.description}</span>
                        </div>
                        <div className="text-xs text-gray-600">Fin propreté : {formatFR(e.cleanUntil, true)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {lvl === "ok" ? (
                          <StatusPill variant="ok">OK</StatusPill>
                        ) : lvl === "jaune" ? (
                          <StatusPill variant="jaune">{"<3j"}</StatusPill>
                        ) : (
                          <StatusPill variant="rouge">{"≤1j"}</StatusPill>
                        )}
                        {done ? <StatusPill variant="ok">Ajoutée</StatusPill> : <StatusPill variant="gris">Manquante</StatusPill>}
                      </div>
                    </div>
                  );
                })}
                {!itemsRequired.length ? <div className="text-sm text-gray-600">Liste vide</div> : null}
              </div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="font-bold text-gray-900 mb-3">Dans le chariot</div>
              <div className="space-y-2">
                {itemsPicked.map((e) => (
                  <div key={e.ref} className="flex items-center justify-between rounded-xl border p-3">
                    <div>
                      <div className="font-semibold">
                        {e.ref} <span className="font-normal text-gray-600">— {e.description}</span>
                      </div>
                      <div className="text-xs text-gray-600">Fin propreté : {formatFR(e.cleanUntil, true)}</div>
                    </div>
                    <button
                      onClick={() => removeEquipmentFromRequest(req.id, e.ref)}
                      className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold cursor-pointer inline-flex items-center gap-2"
                    >
                      <FaTrashAlt />
                      Retirer
                    </button>
                  </div>
                ))}
                {!itemsPicked.length ? <div className="text-sm text-gray-600">Aucune pièce ajoutée</div> : null}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              disabled={!allDone}
              onClick={() => {
                markRequestDone(req.id);
                navigate(`/report/${req.id}`);
              }}
              className={`px-6 py-3 rounded-xl font-semibold text-white transition inline-flex items-center gap-2 ${
                allDone ? "bg-[#790022] hover:bg-[#9b0034] cursor-pointer" : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              <FaPrint />
              Imprimer rapport
            </button>
          </div>
        </div>
      </div>

      <QrScannerModal isOpen={scanCartOpen} onClose={() => setScanCartOpen(false)} onScan={(txt) => handleAssignCart(txt)} />
      <QrScannerModal isOpen={scanEquipOpen} onClose={() => setScanEquipOpen(false)} onScan={(txt) => handleAddEquipment(txt)} />

      <ConfirmModal
        isOpen={confirmAssignOpen}
        onCancel={() => setConfirmAssignOpen(false)}
        onConfirm={() => {
          assignCart(req.id, cartInput.trim());
          setConfirmAssignOpen(false);
          toast.success("Chariot assigné, demande en cours");
        }}
        title="Confirmer l’assignation"
        message={`Confirmer l’assignation du chariot ${cartInput.trim()} à la demande ${req.id} ?`}
      />

      <ConfirmModal
        isOpen={confirmBlockedOpen}
        onCancel={() => setConfirmBlockedOpen(false)}
        onConfirm={() => setConfirmBlockedOpen(false)}
        title="Impossible d’ajouter"
        message={blockedMsg}
        confirmText="OK"
        cancelText="Fermer"
      />
    </div>
  );
}