import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaClipboardList,
  FaPlayCircle,
  FaCheckCircle,
  FaShoppingCart,
  FaBoxes,
  FaCalendarAlt,
  FaIndustry,
  FaUser
} from "react-icons/fa";
import { useAppData } from "../contexts/AppDataContext";
import StatusPill from "../components/ui/StatusPill";
import { formatFR, toDate } from "../data/date";

function normalizeStatus(status) {
  if (status === "prêt") return "terminé";
  if (status === "en cours") return "en cours";
  return "à faire";
}

function daysTo(dateISO) {
  const d = toDate(dateISO);
  if (!d) return null;
  const ms = d.getTime() - new Date().getTime();
  return Math.ceil(ms / 86400000);
}

function urgencyBadge(dateSouhaitee) {
  const d = daysTo(dateSouhaitee);
  if (d === null) return null;
  if (d <= 0) return { label: "Aujourd’hui", variant: "rouge" };
  if (d === 1) return { label: "Demain", variant: "jaune" };
  if (d <= 3) return { label: "≤ 3 jours", variant: "jaune" };
  return null;
}

function pct(picked, total) {
  if (!total) return 0;
  return Math.min(100, Math.round((picked / total) * 100));
}

function ProgressRing({ value }) {
  const v = Math.max(0, Math.min(100, value));
  const style = {
    background: `conic-gradient(#790022 ${v * 3.6}deg, rgba(0,0,0,0.08) 0deg)`
  };
  return (
    <div className="w-10 h-10 rounded-full p-[2px]" style={style}>
      <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
        <span className="text-xs font-extrabold text-[#790022]">{v}%</span>
      </div>
    </div>
  );
}

function ColumnShell({ title, icon, count, headerVariant, children }) {
  return (
    <div className="rounded-3xl bg-white/40 backdrop-blur-xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-white/50">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#790022]/10 text-[#790022] flex items-center justify-center shadow-sm">
              {icon}
            </div>
            <div className="font-extrabold text-gray-900">{title}</div>
          </div>
          <StatusPill variant={headerVariant}>{count}</StatusPill>
        </div>
      </div>
      <div className="px-4 pb-5 pt-4 space-y-4">{children}</div>
    </div>
  );
}

function Card({ r, onOpen }) {
  const total = r._total;
  const picked = r._picked;
  const p = pct(picked, total);
  const urgent = urgencyBadge(r.dateSouhaitee);

  const statusPill =
    r._statusNorm === "à faire" ? "jaune" : r._statusNorm === "en cours" ? "bordeaux" : "ok";

  const statusLabel =
    r._statusNorm === "à faire" ? "À faire" : r._statusNorm === "en cours" ? "En cours" : "Terminé";

  const accent =
    r._statusNorm === "à faire"
      ? "from-yellow-400 to-yellow-200"
      : r._statusNorm === "en cours"
      ? "from-[#790022] to-[#790022]/30"
      : "from-emerald-500 to-emerald-200";

  const cartVariant = r.cartRef ? "bordeaux" : "gris";

  return (
    <button
      onClick={onOpen}
      className="w-full text-left rounded-2xl bg-white shadow-sm hover:shadow-lg transition cursor-pointer overflow-hidden transform hover:-translate-y-0.5"
    >
      <div className={`h-1 bg-gradient-to-r ${accent}`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-lg font-extrabold text-[#790022]">{r.id}</div>
              <StatusPill variant={statusPill}>{statusLabel}</StatusPill>
              {urgent ? <StatusPill variant={urgent.variant}>{urgent.label}</StatusPill> : null}
            </div>

            <div className="mt-1 text-sm text-gray-700 flex items-center gap-2">
              <FaIndustry className="text-gray-500" />
              <span className="font-semibold">{r.ligneProduction}</span>
            </div>
          </div>

          <ProgressRing value={p} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="text-gray-600 flex items-center gap-2">
            <FaUser className="text-gray-500" />
            <span>Demandeur</span>
          </div>
          <div className="font-semibold text-gray-900 truncate">{r.demandeur}</div>

          <div className="text-gray-600 flex items-center gap-2">
            <FaCalendarAlt className="text-gray-500" />
            <span>Souhaitée</span>
          </div>
          <div className="font-semibold text-gray-900">{formatFR(r.dateSouhaitee, true)}</div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <StatusPill variant={cartVariant}>
            <span className="inline-flex items-center gap-2">
              <FaShoppingCart />
              {r.cartRef ? r.cartRef : "Chariot non assigné"}
            </span>
          </StatusPill>

          <StatusPill variant={picked === total && total > 0 ? "ok" : picked > 0 ? "bordeaux" : "gris"}>
            <span className="inline-flex items-center gap-2">
              <FaBoxes />
              {picked}/{total} pièces
            </span>
          </StatusPill>
        </div>

        <div className="mt-3 h-2 rounded-full bg-gray-200 overflow-hidden">
          <div className="h-2 rounded-full bg-[#790022]" style={{ width: `${p}%` }} />
        </div>

        <div className="mt-4 flex items-center justify-end text-sm font-extrabold text-[#790022]">
          <span className="inline-flex items-center gap-2">
            {r._statusNorm === "à faire" ? <FaClipboardList /> : r._statusNorm === "en cours" ? <FaPlayCircle /> : <FaCheckCircle />}
            Ouvrir
          </span>
        </div>
      </div>
    </button>
  );
}

export default function CartRequestsPage() {
  const { requests } = useAppData();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const enriched = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return requests
      .filter((r) => {
        if (!qq) return true;
        return (r.id + " " + r.ligneProduction + " " + r.demandeur).toLowerCase().includes(qq);
      })
      .map((r) => {
        const total = r.requiredEquipmentRefs?.length || 0;
        const picked = r.pickedEquipmentRefs?.length || 0;
        const statusNorm = normalizeStatus(r.status);
        return { ...r, _total: total, _picked: picked, _statusNorm: statusNorm };
      })
      .sort((a, b) => new Date(a.dateSouhaitee).getTime() - new Date(b.dateSouhaitee).getTime());
  }, [requests, q]);

  const cols = useMemo(() => {
    return {
      "à faire": enriched.filter((r) => r._statusNorm === "à faire"),
      "en cours": enriched.filter((r) => r._statusNorm === "en cours"),
      "terminé": enriched.filter((r) => r._statusNorm === "terminé")
    };
  }, [enriched]);

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-[#790022]">Chariots à préparer</h1>
          </div>

          <div className="w-full lg:w-[420px]">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher (demande, ligne, demandeur)…"
              className="w-full rounded-2xl px-4 py-3 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#790022]"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <ColumnShell title="À faire" icon={<FaClipboardList />} count={cols["à faire"].length} headerVariant="jaune">
            {cols["à faire"].length ? (
              cols["à faire"].map((r) => <Card key={r.id} r={r} onOpen={() => navigate(`/chariots/${r.id}`)} />)
            ) : (
              <div className="rounded-2xl bg-white/70 shadow-sm p-6 text-center text-gray-600">
                Rien à faire pour l’instant
              </div>
            )}
          </ColumnShell>

          <ColumnShell title="En cours" icon={<FaPlayCircle />} count={cols["en cours"].length} headerVariant="bordeaux">
            {cols["en cours"].length ? (
              cols["en cours"].map((r) => <Card key={r.id} r={r} onOpen={() => navigate(`/chariots/${r.id}`)} />)
            ) : (
              <div className="rounded-2xl bg-white/70 shadow-sm p-6 text-center text-gray-600">
                Aucune préparation en cours
              </div>
            )}
          </ColumnShell>

          <ColumnShell title="Terminé" icon={<FaCheckCircle />} count={cols["terminé"].length} headerVariant="ok">
            {cols["terminé"].length ? (
              cols["terminé"].map((r) => <Card key={r.id} r={r} onOpen={() => navigate(`/report/${r.id}`)} />)
            ) : (
              <div className="rounded-2xl bg-white/70 shadow-sm p-6 text-center text-gray-600">
                Aucun chariot terminé
              </div>
            )}
          </ColumnShell>
        </div>
      </div>
    </div>
  );
}