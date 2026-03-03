import React, { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { FaQrcode, FaPlus, FaTrashAlt, FaBroom } from "react-icons/fa";
import { useAppData } from "../contexts/AppDataContext";
import ConfirmModal from "../components/Utils/ConfirmModal";
import QrScannerModal from "../components/qr/QrScannerModal";
import StatusPill from "../components/ui/StatusPill";
import { formatFR } from "../data/date";

export default function CleanEquipmentsPage() {
  const { equipments, getEquipmentByRef, washEquipments } = useAppData();
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedItems = useMemo(() => {
    const set = new Set(selected);
    return equipments.filter((e) => set.has(e.ref));
  }, [equipments, selected]);

  const addRef = (refRaw) => {
    const ref = (refRaw || "").trim();
    if (!ref) return;
    const e = getEquipmentByRef(ref);
    if (!e) {
      toast.error("Référence inconnue");
      return;
    }
    setSelected((prev) => (prev.includes(ref) ? prev : [...prev, ref]));
  };

  const removeRef = (ref) => setSelected((prev) => prev.filter((x) => x !== ref));

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-[#790022]">Nettoyage</h1>
          </div>

          <button
            onClick={() => setScanOpen(true)}
            className="rounded-2xl px-5 py-3 bg-[#790022] hover:bg-[#9b0034] text-white font-extrabold shadow-sm transition inline-flex items-center gap-2 w-fit"
          >
            <FaQrcode />
            Scanner QR
          </button>
        </div>

        <div className="rounded-3xl bg-white/40 backdrop-blur-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-white/50 flex items-center justify-between gap-3">
            <div>
              <div className="font-extrabold text-gray-900">Sélection</div>
              <div className="text-sm text-gray-700 mt-1">Fin propreté sera recalculée : aujourd’hui + 7 jours</div>
            </div>
            <StatusPill variant="bordeaux">{selectedItems.length} pièce(s)</StatusPill>
          </div>

          <div className="px-4 pb-6 pt-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Saisir la référence (ex: EQP-0001)"
                  className="w-full rounded-2xl px-4 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
                />
                <button
                  onClick={() => {
                    addRef(input);
                    setInput("");
                  }}
                  className="rounded-2xl px-5 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition inline-flex items-center gap-2 w-fit"
                >
                  <FaPlus />
                  Ajouter
                </button>
              </div>
            </div>

            <div className="grid gap-4">
              {selectedItems.map((e) => (
                <div key={e.ref} className="rounded-2xl bg-white shadow-sm p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-lg font-extrabold text-[#790022]">{e.ref}</div>
                      <StatusPill variant="bordeaux">{e.locationStatus === "sur_ligne" ? "Sur ligne" : "Magasin"}</StatusPill>
                    </div>
                    <div className="text-gray-800 mt-1">{e.description}</div>
                    <div className="text-sm text-gray-600 mt-2">
                      Dernier nettoyage : <span className="font-semibold">{formatFR(e.lastCleanedAt, true)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => removeRef(e.ref)}
                    className="rounded-2xl px-4 py-2 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition inline-flex items-center gap-2"
                  >
                    <FaTrashAlt />
                    Retirer
                  </button>
                </div>
              ))}

              {!selectedItems.length ? (
                <div className="rounded-2xl bg-white/70 shadow-sm p-8 text-center text-gray-600">
                  Ajoute une pièce via scan QR ou saisie de référence
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setSelected([])}
                className="rounded-2xl px-5 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
              >
                Vider
              </button>

              <button
                disabled={!selectedItems.length}
                onClick={() => setConfirmOpen(true)}
                className={`rounded-2xl px-5 py-3 font-extrabold text-white shadow-sm transition inline-flex items-center gap-2 ${
                  selectedItems.length ? "bg-[#790022] hover:bg-[#9b0034]" : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                <FaBroom />
                Confirmer nettoyage
              </button>
            </div>
          </div>
        </div>
      </div>

      <QrScannerModal
        isOpen={scanOpen}
        onClose={() => setScanOpen(false)}
        onScan={(txt) => addRef(txt)}
      />

      <ConfirmModal
        isOpen={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          washEquipments(selected);
          setConfirmOpen(false);
          setSelected([]);
          toast.success("Nettoyage enregistré : fin de propreté = aujourd’hui + 7 jours");
        }}
        title="Confirmer le nettoyage"
        message="Confirme que les pièces sélectionnées ont été lavées ?"
        confirmText="Oui, valider"
        cancelText="Annuler"
      />
    </div>
  );
}