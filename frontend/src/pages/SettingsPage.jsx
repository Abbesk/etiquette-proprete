import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ToastContainer, toast } from "react-toastify";
import { FaFilter, FaTrash, FaClipboardList } from "react-icons/fa";
import StatusPill from "../components/ui/StatusPill";
import { formatFR } from "../data/date";
import { clearAuditEvents, getAuditEvents } from "../data/auditTrail";


function SettingsPage() {
  const { t } = useTranslation();

  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [action, setAction] = useState("all");

  const events = useMemo(() => getAuditEvents(), []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return events.filter((e) => {
      if (role !== "all" && (e.actorRole || "").toLowerCase() !== role) return false;
      if (action !== "all" && (e.action || "").toLowerCase() !== action) return false;
      if (!qq) return true;
      const blob = JSON.stringify(e).toLowerCase();
      return blob.includes(qq);
    });
  }, [events, q, role, action]);

  const actionOptions = useMemo(() => {
    const set = new Set(events.map((e) => e.action).filter(Boolean));
    return Array.from(set).sort();
  }, [events]);

  const roleOptions = useMemo(() => {
    const set = new Set(events.map((e) => e.actorRole).filter(Boolean));
    return Array.from(set).sort();
  }, [events]);



  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
      <ToastContainer />
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-[#790022]">{t("settings")}</h1>
            <div className="text-gray-700 mt-1">Audit trail (préparation → récupération → réception ligne → association OF)</div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => {
                try {
                  clearAuditEvents();
                  toast.success("Audit trail vidé");
                  window.location.reload();
                } catch {
                  toast.error("Impossible de vider l'audit trail");
                }
              }}
              className="rounded-2xl px-5 py-3 bg-white hover:bg-gray-50 font-extrabold text-gray-900 shadow-sm transition inline-flex items-center gap-2"
            >
              <FaTrash />
              Vider
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white/40 backdrop-blur-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-white/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#790022]/10 text-[#790022] flex items-center justify-center shadow-sm">
                <FaClipboardList />
              </div>
              <div>
                <div className="font-extrabold text-gray-900">Événements</div>
                <div className="text-sm text-gray-700 mt-1">{filtered.length} / {events.length}</div>
              </div>
            </div>
            <StatusPill variant="bordeaux">{filtered.length}</StatusPill>
          </div>

          <div className="px-4 pb-6 pt-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <div className="grid lg:grid-cols-[1fr_auto_auto] gap-3">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Rechercher (demande, chariot, pièce, OF, action, utilisateur…)"
                  className="w-full rounded-2xl px-4 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
                />
                <div className="flex gap-2">
                  <div className="rounded-2xl bg-gray-50 px-3 py-2 flex items-center gap-2">
                    <FaFilter className="text-gray-600" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="bg-transparent outline-none font-semibold"
                    >
                      <option value="all">Tous rôles</option>
                      {roleOptions.map((r) => (
                        <option key={r} value={String(r).toLowerCase()}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div className="rounded-2xl bg-gray-50 px-3 py-2 flex items-center gap-2">
                    <select
                      value={action}
                      onChange={(e) => setAction(e.target.value)}
                      className="bg-transparent outline-none font-semibold"
                    >
                      <option value="all">Toutes actions</option>
                      {actionOptions.map((a) => (
                        <option key={a} value={String(a).toLowerCase()}>{a}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-[#790022] text-white">
                    <tr>
                      <th className="p-3 text-left">Date</th>
                      <th className="p-3 text-left">Rôle</th>
                      <th className="p-3 text-left">Utilisateur</th>
                      <th className="p-3 text-left">Action</th>
                      <th className="p-3 text-left">Demande</th>
                      <th className="p-3 text-left">Chariot</th>
                      <th className="p-3 text-left">Détails</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((e, idx) => {
                      const variant = e.actorRole === "admin" ? "bordeaux" : e.actorRole === "user" ? "ok" : "gris";
                      const zebra = idx % 2 ? "bg-gray-50" : "";
                      return (
                        <tr key={e.id || idx} className={zebra}>
                          <td className="p-3 whitespace-nowrap">{formatFR(e.ts, true)}</td>
                          <td className="p-3"><StatusPill variant={variant}>{e.actorRole || "-"}</StatusPill></td>
                          <td className="p-3">{e.actorName || "-"}</td>
                          <td className="p-3 font-semibold">{e.action || "-"}</td>
                          <td className="p-3">{e.requestId || "-"}</td>
                          <td className="p-3">{e.cartRef || "-"}</td>
                          <td className="p-3">
                            {e.equipmentRef ? (
                              <span className="inline-flex items-center gap-2">
                                <StatusPill variant="gris">pièce</StatusPill> {e.equipmentRef}
                              </span>
                            ) : e.details ? (
                              <span className="text-gray-700">{JSON.stringify(e.details)}</span>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {!filtered.length ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-600">Aucun événement</td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
