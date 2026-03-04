import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaQrcode,
  FaPlus,
  FaTrashAlt,
  FaShoppingCart,
  FaBoxes,
  FaPrint,
  FaArrowDown,
  FaClipboardCheck
} from "react-icons/fa";
import { useAppData } from "../contexts/AppDataContext.jsx";
import QrScannerModal from "../components/qr/QrScannerModal.jsx";
import ConfirmModal from "../components/Utils/ConfirmModal.jsx";
import StatusPill from "../components/ui/StatusPill.jsx";
import ProgressBar from "../components/ui/ProgressBar.jsx";
import { daysRemaining, formatFR, alertLevel } from "../data/date.js";
import userData from "../config/UserData.js";
import {
  addRetrieveScan,
  getWorkflow,
  markReportGenerated,
  patchWorkflow,
  removeRetrieveScan,
  validateRetrieval
} from "../data/workflowStore.js";
import { addAuditEvent } from "../data/auditTrail.js";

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

  const actorName = userData?.user?.username || userData?.user?.email || "Outilleur";

  const [cartInput, setCartInput] = useState("");
  const [equipInput, setEquipInput] = useState("");
  const [retrieveInput, setRetrieveInput] = useState("");
  const [scanCartOpen, setScanCartOpen] = useState(false);
  const [scanEquipOpen, setScanEquipOpen] = useState(false);
  const [scanRetrieveOpen, setScanRetrieveOpen] = useState(false);

  const [wf, setWf] = useState(() => getWorkflow(requestId));

  const [confirmAssignOpen, setConfirmAssignOpen] = useState(false);
  const [confirmBlockedOpen, setConfirmBlockedOpen] = useState(false);
  const [blockedMsg, setBlockedMsg] = useState("");

  const [confirmValidateRetrievalOpen, setConfirmValidateRetrievalOpen] = useState(false);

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

  // Équipements à DONNER à la ligne (déjà existant dans l'app)
  const required = req.requiredEquipmentRefs || [];
  const picked = req.pickedEquipmentRefs || [];
  const total = required.length;

  // Équipements à RÉCUPÉRER de la ligne (nouveau)
  const toRetrieve = req.retrieveEquipmentRefs || req.pickupEquipmentRefs || req.toPickupEquipmentRefs || [];
  const retrieved = wf.retrieveScannedRefs || [];
  const totalRetrieve = toRetrieve.length;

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
    addAuditEvent({
      actorRole: "admin",
      actorName,
      action: "equip_added_to_cart",
      requestId: req.id,
      cartRef: req.cartRef || null,
      equipmentRef: ref
    });
    toast.success("Pièce ajoutée");
    setEquipInput("");
  };

  const allDelivered = total === 0 ? true : picked.length === total;
  const canRetrieveNow = allDelivered;

  const handleRetrieveEquipment = (refRaw) => {
    const ref = (refRaw || "").trim();
    if (!ref) return;
    if (!req.cartRef) return toast.error("Assigne d'abord un chariot");
    if (!canRetrieveNow) return toast.error("Récupération possible uniquement quand toute la liste à livrer est prête");
    const eq = getEquipmentByRef(ref);
    if (!eq) return toast.error("Référence équipement inconnue");
    if (!toRetrieve.includes(ref)) return toast.error("Cette pièce n'est pas dans la liste à récupérer");
    if (retrieved.includes(ref)) return toast.info("Pièce déjà scannée");

    const next = addRetrieveScan(req.id, ref);
    setWf(next);
    addAuditEvent({
      actorRole: "admin",
      actorName,
      action: "equip_retrieved_scanned",
      requestId: req.id,
      cartRef: req.cartRef || null,
      equipmentRef: ref
    });
    toast.success("Pièce récupérée scannée");
    setRetrieveInput("");
  };

  const allDone = allDelivered;
  const allRetrieved = totalRetrieve === 0 ? true : retrieved.length === totalRetrieve;
  const retrievalValidated = !!wf.retrieveValidatedAt || totalRetrieve === 0;
  const canPrint = allDone && allRetrieved && retrievalValidated;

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
            <div className="text-lg font-bold text-gray-900">À livrer sur ligne</div>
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
                      onClick={() => {
                        removeEquipmentFromRequest(req.id, e.ref);
                        addAuditEvent({
                          actorRole: "admin",
                          actorName,
                          action: "equip_removed_from_cart",
                          requestId: req.id,
                          cartRef: req.cartRef || null,
                          equipmentRef: e.ref
                        });
                      }}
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

          {/* --- Récupération depuis la ligne --- */}
          <div className="rounded-2xl border p-4 bg-gray-50">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-[#790022]/10 text-[#790022] flex items-center justify-center">
                  <FaArrowDown />
                </div>
                <div>
                  <div className="font-extrabold text-gray-900">À récupérer de la ligne</div>
                  <div className="text-sm text-gray-700">
                    {totalRetrieve ? "Aucune condition de propreté" : "Aucune pièce à récupérer pour cette demande"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <StatusPill variant={totalRetrieve ? "bordeaux" : "gris"}>
                  <span className="inline-flex items-center gap-2">
                    <FaBoxes />
                    {retrieved.length}/{totalRetrieve}
                  </span>
                </StatusPill>
                {wf.retrieveValidatedAt ? <StatusPill variant="ok">Réception validée</StatusPill> : null}
              </div>
            </div>

            {totalRetrieve ? (
              <>
                <div className="mt-4">
                  <ProgressBar value={retrieved.length} max={totalRetrieve} />
                </div>

                <div className="mt-4 grid md:grid-cols-[1fr_auto] gap-3">
                  <input
                    value={retrieveInput}
                    onChange={(e) => setRetrieveInput(e.target.value)}
                    placeholder="Scanner ou saisir une pièce à récupérer (ex: EQP-0123)"
                    className="border border-gray-300 rounded-xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-[#790022]"
                    disabled={!req.cartRef || !canRetrieveNow}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRetrieveEquipment(retrieveInput)}
                      disabled={!req.cartRef || !canRetrieveNow}
                      className={`px-5 py-3 rounded-xl font-semibold text-white transition ${
                        req.cartRef && canRetrieveNow
                          ? "bg-[#790022] hover:bg-[#9b0034] cursor-pointer"
                          : "bg-gray-400 cursor-not-allowed"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <FaPlus />
                        Ajouter
                      </span>
                    </button>
                    <button
                      onClick={() => setScanRetrieveOpen(true)}
                      disabled={!req.cartRef || !canRetrieveNow}
                      className={`px-5 py-3 rounded-xl font-semibold transition inline-flex items-center gap-2 ${
                        req.cartRef && canRetrieveNow
                          ? "bg-white hover:bg-gray-100 cursor-pointer"
                          : "bg-white text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      <FaQrcode />
                      Scanner
                    </button>
                  </div>
                </div>

                {!canRetrieveNow ? (
                  <div className="mt-3 text-sm text-gray-700">
                    <StatusPill variant="jaune">Info</StatusPill>
                    <span className="ml-2">Termine d’abord la liste à livrer pour activer la récupération.</span>
                  </div>
                ) : null}

                <div className="mt-4 grid lg:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white border p-4">
                    <div className="font-bold text-gray-900 mb-3">Liste à récupérer</div>
                    <div className="space-y-2">
                      {toRetrieve.map((ref) => {
                        const e = getEquipmentByRef(ref);
                        const scanned = retrieved.includes(ref);
                        return (
                          <div key={ref} className="flex items-center justify-between rounded-xl border p-3">
                            <div>
                              <div className="font-semibold">
                                {ref} <span className="font-normal text-gray-600">— {e?.description || ""}</span>
                              </div>
                              <div className="text-xs text-gray-600">
                                Statut propreté : non bloquant
                              </div>
                            </div>
                            {scanned ? <StatusPill variant="ok">Scannée</StatusPill> : <StatusPill variant="gris">À récupérer</StatusPill>}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border p-4">
                    <div className="font-bold text-gray-900 mb-3">Scannées</div>
                    <div className="space-y-2">
                      {retrieved.map((ref) => {
                        const e = getEquipmentByRef(ref);
                        return (
                          <div key={ref} className="flex items-center justify-between rounded-xl border p-3">
                            <div>
                              <div className="font-semibold">
                                {ref} <span className="font-normal text-gray-600">— {e?.description || ""}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                const next = removeRetrieveScan(req.id, ref);
                                setWf(next);
                                addAuditEvent({
                                  actorRole: "admin",
                                  actorName,
                                  action: "equip_retrieve_unscanned",
                                  requestId: req.id,
                                  cartRef: req.cartRef || null,
                                  equipmentRef: ref
                                });
                              }}
                              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold cursor-pointer inline-flex items-center gap-2"
                            >
                              <FaTrashAlt />
                              Retirer
                            </button>
                          </div>
                        );
                      })}
                      {!retrieved.length ? <div className="text-sm text-gray-600">Aucune pièce scannée</div> : null}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end">
                  <button
                    disabled={!allRetrieved || !!wf.retrieveValidatedAt}
                    onClick={() => setConfirmValidateRetrievalOpen(true)}
                    className={`px-6 py-3 rounded-xl font-semibold text-white transition inline-flex items-center gap-2 ${
                      allRetrieved && !wf.retrieveValidatedAt
                        ? "bg-[#790022] hover:bg-[#9b0034] cursor-pointer"
                        : "bg-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <FaClipboardCheck />
                    Valider réception (ligne)
                  </button>
                </div>
              </>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              disabled={!canPrint}
              onClick={() => {
                if (!canPrint) return;
                markRequestDone(req.id);
                markReportGenerated(req.id);
                // Keep latest wf in case another tab updated it
                setWf((prev) => patchWorkflow(req.id, { ...prev, reportGeneratedAt: new Date().toISOString() }));

                addAuditEvent({
                  actorRole: "admin",
                  actorName,
                  action: "report_generated",
                  requestId: req.id,
                  cartRef: req.cartRef || null,
                  details: {
                    deliveredCount: picked.length,
                    deliveredTotal: total,
                    retrievedCount: retrieved.length,
                    retrievedTotal: totalRetrieve
                  }
                });
                navigate(`/report/${req.id}`);
              }}
              className={`px-6 py-3 rounded-xl font-semibold text-white transition inline-flex items-center gap-2 ${
                canPrint ? "bg-[#790022] hover:bg-[#9b0034] cursor-pointer" : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              <FaPrint />
              Imprimer rapport
            </button>
          </div>
        </div>
      </div>

      <QrScannerModal
        isOpen={scanCartOpen}
        onClose={() => setScanCartOpen(false)}
        onScan={(txt) => handleAssignCart(txt)}
        title="Scanner un chariot"
      />
      <QrScannerModal
        isOpen={scanEquipOpen}
        onClose={() => setScanEquipOpen(false)}
        onScan={(txt) => handleAddEquipment(txt)}
        title="Scanner un équipement (à livrer)"
      />
      <QrScannerModal
        isOpen={scanRetrieveOpen}
        onClose={() => setScanRetrieveOpen(false)}
        onScan={(txt) => handleRetrieveEquipment(txt)}
        title="Scanner un équipement (à récupérer)"
      />

      <ConfirmModal
        isOpen={confirmAssignOpen}
        onCancel={() => setConfirmAssignOpen(false)}
        onConfirm={() => {
          assignCart(req.id, cartInput.trim());
          setConfirmAssignOpen(false);
          addAuditEvent({
            actorRole: "admin",
            actorName,
            action: "cart_assigned",
            requestId: req.id,
            cartRef: cartInput.trim()
          });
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

      <ConfirmModal
        isOpen={confirmValidateRetrievalOpen}
        onCancel={() => setConfirmValidateRetrievalOpen(false)}
        onConfirm={() => {
          const next = validateRetrieval(req.id);
          setWf(next);
          setConfirmValidateRetrievalOpen(false);
          addAuditEvent({
            actorRole: "admin",
            actorName,
            action: "retrieval_validated",
            requestId: req.id,
            cartRef: req.cartRef || null,
            details: { retrievedCount: retrieved.length, retrievedTotal: totalRetrieve }
          });
          toast.success("Réception validée");
        }}
        title="Valider la réception"
        message="Confirme que toutes les pièces à récupérer ont été réceptionnées depuis la ligne ?"
        confirmText="Oui, valider"
        cancelText="Annuler"
      />
    </div>
  );
}