import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaQrcode, FaWarehouse, FaIndustry, FaFilter, FaTimes, FaUndo } from "react-icons/fa";
import { useAppData } from "../contexts/AppDataContext";
import StatusPill from "../components/ui/StatusPill";
import QrCodeModal from "../components/modals/QrCodeModal";
import { alertLevel, formatFR, isValidClean, toDate } from "../data/date";

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function Checkbox({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800 select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-[#790022]"
      />
      {label}
    </label>
  );
}

function Popover({ open, rect, onClose, children, title }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    const onDown = (e) => {
      const el = ref.current;
      if (!el) return;
      if (el.contains(e.target)) return;
      onClose?.();
    };

    const onScroll = () => onClose?.();
    const onResize = () => onClose?.();

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open, onClose]);

  if (!open || !rect) return null;

  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const maxW = 360;
  const pad = 12;

  let left = rect.left;
  let top = rect.bottom + 10;

  if (left + maxW + pad > vw) left = vw - maxW - pad;
  if (left < pad) left = pad;

  return (
    <div
      className="fixed z-[9999]"
      style={{ left, top, width: maxW }}
    >
      <div
        ref={ref}
        className="rounded-2xl bg-white shadow-lg ring-1 ring-black/5 overflow-hidden"
      >
        <div className="px-4 py-3 bg-gray-50 flex items-center justify-between gap-3">
          <div className="font-extrabold text-gray-900 truncate">{title}</div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white hover:bg-gray-100 transition"
          >
            <FaTimes />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export default function EquipmentsPage() {
  const { equipments } = useAppData();

  const defaultFilters = useMemo(
    () => ({
      ref: "",
      description: "",
      lastCleanedFrom: "",
      lastCleanedTo: "",
      cleanUntilFrom: "",
      cleanUntilTo: "",
      valide: { oui: true, non: true },
      proprete: { propre: true, aNettoyer: true },
      alerte: { ras: true, jaune: true, rouge: true },
      emplacement: { magasin: true, ligne: true }
    }),
    []
  );

  const [filters, setFilters] = useState(defaultFilters);

  const [activeFilter, setActiveFilter] = useState({ key: null, rect: null });
  const closeFilter = () => setActiveFilter({ key: null, rect: null });

  const [qrOpen, setQrOpen] = useState(false);
  const [qrEquip, setQrEquip] = useState(null);

  const openQr = (e) => {
    setQrEquip(e);
    setQrOpen(true);
  };

  const closeQr = () => {
    setQrOpen(false);
    setQrEquip(null);
  };

  const openFilter = (key, el) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    setActiveFilter({ key, rect: r });
  };

  const isActive = useMemo(() => {
    const f = filters;
    return {
      ref: !!f.ref.trim(),
      description: !!f.description.trim(),
      lastCleanedAt: !!f.lastCleanedFrom || !!f.lastCleanedTo,
      cleanUntil: !!f.cleanUntilFrom || !!f.cleanUntilTo,
      valide: !(f.valide.oui && f.valide.non),
      proprete: !(f.proprete.propre && f.proprete.aNettoyer),
      alerte: !(f.alerte.ras && f.alerte.jaune && f.alerte.rouge),
      emplacement: !(f.emplacement.magasin && f.emplacement.ligne)
    };
  }, [filters]);

  const resetFilters = () => {
    setFilters(defaultFilters);
    closeFilter();
  };

  const filtered = useMemo(() => {
    const refQ = filters.ref.trim().toLowerCase();
    const descQ = filters.description.trim().toLowerCase();

    const lastFrom = filters.lastCleanedFrom ? startOfDay(new Date(filters.lastCleanedFrom)) : null;
    const lastTo = filters.lastCleanedTo ? endOfDay(new Date(filters.lastCleanedTo)) : null;

    const untilFrom = filters.cleanUntilFrom ? startOfDay(new Date(filters.cleanUntilFrom)) : null;
    const untilTo = filters.cleanUntilTo ? endOfDay(new Date(filters.cleanUntilTo)) : null;

    return equipments
      .filter((e) => {
        if (refQ && !String(e.ref || "").toLowerCase().includes(refQ)) return false;
        if (descQ && !String(e.description || "").toLowerCase().includes(descQ)) return false;

        const last = toDate(e.lastCleanedAt);
        const until = toDate(e.cleanUntil);

        if (lastFrom && (!last || last < lastFrom)) return false;
        if (lastTo && (!last || last > lastTo)) return false;

        if (untilFrom && (!until || until < untilFrom)) return false;
        if (untilTo && (!until || until > untilTo)) return false;

        const valid = isValidClean(e.cleanUntil);
        if (!filters.valide.oui && valid) return false;
        if (!filters.valide.non && !valid) return false;

        const cleanStatus = valid ? "propre" : "aNettoyer";
        if (!filters.proprete.propre && cleanStatus === "propre") return false;
        if (!filters.proprete.aNettoyer && cleanStatus === "aNettoyer") return false;

        const lvl = alertLevel(e.cleanUntil);
        const alertKey = lvl === "ok" ? "ras" : lvl === "jaune" ? "jaune" : "rouge";
        if (!filters.alerte[alertKey]) return false;

        const locKey = e.locationStatus === "sur_ligne" ? "ligne" : "magasin";
        if (!filters.emplacement[locKey]) return false;

        return true;
      })
      .sort((a, b) => new Date(a.cleanUntil).getTime() - new Date(b.cleanUntil).getTime());
  }, [equipments, filters]);

  const Header = ({ label, filterKey }) => {
    const btnRef = useRef(null);
    const active = isActive[filterKey];

    return (
      <div className="flex items-center justify-between gap-3">
        <span className="font-extrabold">{label}</span>
        <button
          ref={btnRef}
          onClick={() => openFilter(filterKey, btnRef.current)}
          className={`p-2 rounded-xl transition ${
            active ? "bg-white/20 hover:bg-white/25" : "bg-white/10 hover:bg-white/20"
          }`}
          title="Filtrer"
        >
          <FaFilter />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-gray-50 to-gray-200">
      <div className="max-w-screen-2xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-[#790022]">Équipements</h1>
          </div>

          <button
            onClick={resetFilters}
            className="rounded-2xl px-5 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition inline-flex items-center gap-2 w-fit"
          >
            <FaUndo />
            Réinitialiser
          </button>
        </div>

        <div className="rounded-3xl bg-white/40 backdrop-blur-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-white/50">
            <div className="font-extrabold text-gray-900">Liste des équipements</div>
          </div>

          <div className="px-4 pb-6 pt-4 overflow-x-auto">
            <div className="min-w-[1100px] bg-white rounded-2xl shadow-sm overflow-hidden">
              <table className="min-w-full text-sm">
                <thead className="bg-[#790022] text-white">
                  <tr>
                    <th className="p-4 text-left"><Header label="Ref" filterKey="ref" /></th>
                    <th className="p-4 text-left"><Header label="Description" filterKey="description" /></th>
                    <th className="p-4 text-left"><Header label="Dernier nettoyage" filterKey="lastCleanedAt" /></th>
                    <th className="p-4 text-left"><Header label="Fin propreté" filterKey="cleanUntil" /></th>
                    <th className="p-4 text-left"><Header label="Valide" filterKey="valide" /></th>
                    <th className="p-4 text-left"><Header label="Statut propreté" filterKey="proprete" /></th>
                    <th className="p-4 text-left"><Header label="Alerte" filterKey="alerte" /></th>
                    <th className="p-4 text-left"><Header label="Emplacement" filterKey="emplacement" /></th>
                    <th className="p-4 text-left">QR code</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((e, i) => {
                    const valid = isValidClean(e.cleanUntil);
                    const lvl = alertLevel(e.cleanUntil);

                    const locationLabel =
                      e.locationStatus === "sur_ligne"
                        ? `Sur ligne${e.lineName ? ` (${e.lineName})` : ""}`
                        : "En magasin";

                    return (
                      <tr
                        key={e.ref}
                        className={`${i % 2 ? "bg-gray-50" : "bg-white"} hover:bg-gray-100 transition`}
                      >
                        <td className="p-4 font-extrabold text-gray-900">{e.ref}</td>
                        <td className="p-4 text-gray-800">{e.description}</td>
                        <td className="p-4 text-gray-700">{formatFR(e.lastCleanedAt, true)}</td>
                        <td className="p-4 text-gray-700">{formatFR(e.cleanUntil, true)}</td>

                        <td className="p-4">
                          {valid ? <StatusPill variant="ok">Oui</StatusPill> : <StatusPill variant="rouge">Non</StatusPill>}
                        </td>

                        <td className="p-4">
                          {valid ? <StatusPill variant="ok">Propre</StatusPill> : <StatusPill variant="rouge">À nettoyer</StatusPill>}
                        </td>

                        <td className="p-4">
                          {lvl === "ok" ? (
                            <StatusPill variant="ok">RAS</StatusPill>
                          ) : lvl === "jaune" ? (
                            <StatusPill variant="jaune">{"< 3 jours"}</StatusPill>
                          ) : (
                            <StatusPill variant="rouge">{"≤ 1 jour"}</StatusPill>
                          )}
                        </td>

                        <td className="p-4">
                          <StatusPill variant="bordeaux">
                            <span className="inline-flex items-center gap-2">
                              {e.locationStatus === "sur_ligne" ? <FaIndustry /> : <FaWarehouse />}
                              {locationLabel}
                            </span>
                          </StatusPill>
                        </td>

                        <td className="p-4">
                          <button
                            onClick={() => openQr(e)}
                            className="rounded-2xl px-4 py-2 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 inline-flex items-center gap-2 transition"
                          >
                            <FaQrcode />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {!filtered.length ? (
                <div className="p-10 text-center text-gray-600">Aucun résultat</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <Popover
        open={!!activeFilter.key}
        rect={activeFilter.rect}
        onClose={closeFilter}
        title={
          activeFilter.key === "ref"
            ? "Filtre • Ref"
            : activeFilter.key === "description"
            ? "Filtre • Description"
            : activeFilter.key === "lastCleanedAt"
            ? "Filtre • Dernier nettoyage"
            : activeFilter.key === "cleanUntil"
            ? "Filtre • Fin propreté"
            : activeFilter.key === "valide"
            ? "Filtre • Valide"
            : activeFilter.key === "proprete"
            ? "Filtre • Statut propreté"
            : activeFilter.key === "alerte"
            ? "Filtre • Alerte"
            : activeFilter.key === "emplacement"
            ? "Filtre • Emplacement"
            : "Filtre"
        }
      >
        {activeFilter.key === "ref" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Contient</div>
            <input
              value={filters.ref}
              onChange={(e) => setFilters((p) => ({ ...p, ref: e.target.value }))}
              placeholder="ex: EQP-0001"
              className="w-full rounded-2xl px-4 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
            />
            <button
              onClick={() => setFilters((p) => ({ ...p, ref: "" }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Effacer
            </button>
          </div>
        ) : null}

        {activeFilter.key === "description" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Contient</div>
            <input
              value={filters.description}
              onChange={(e) => setFilters((p) => ({ ...p, description: e.target.value }))}
              placeholder="ex: bac inox"
              className="w-full rounded-2xl px-4 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
            />
            <button
              onClick={() => setFilters((p) => ({ ...p, description: "" }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Effacer
            </button>
          </div>
        ) : null}

        {activeFilter.key === "lastCleanedAt" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Période</div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={filters.lastCleanedFrom}
                onChange={(e) => setFilters((p) => ({ ...p, lastCleanedFrom: e.target.value }))}
                className="w-full rounded-2xl px-3 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
              />
              <input
                type="date"
                value={filters.lastCleanedTo}
                onChange={(e) => setFilters((p) => ({ ...p, lastCleanedTo: e.target.value }))}
                className="w-full rounded-2xl px-3 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
              />
            </div>
            <button
              onClick={() => setFilters((p) => ({ ...p, lastCleanedFrom: "", lastCleanedTo: "" }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Effacer
            </button>
          </div>
        ) : null}

        {activeFilter.key === "cleanUntil" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Période</div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={filters.cleanUntilFrom}
                onChange={(e) => setFilters((p) => ({ ...p, cleanUntilFrom: e.target.value }))}
                className="w-full rounded-2xl px-3 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
              />
              <input
                type="date"
                value={filters.cleanUntilTo}
                onChange={(e) => setFilters((p) => ({ ...p, cleanUntilTo: e.target.value }))}
                className="w-full rounded-2xl px-3 py-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#790022]"
              />
            </div>
            <button
              onClick={() => setFilters((p) => ({ ...p, cleanUntilFrom: "", cleanUntilTo: "" }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Effacer
            </button>
          </div>
        ) : null}

        {activeFilter.key === "valide" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Afficher</div>
            <div className="flex flex-col gap-2">
              <Checkbox
                checked={filters.valide.oui}
                onChange={(v) => setFilters((p) => ({ ...p, valide: { ...p.valide, oui: v } }))}
                label="Valide (Oui)"
              />
              <Checkbox
                checked={filters.valide.non}
                onChange={(v) => setFilters((p) => ({ ...p, valide: { ...p.valide, non: v } }))}
                label="Non valide (Non)"
              />
            </div>
            <button
              onClick={() => setFilters((p) => ({ ...p, valide: { oui: true, non: true } }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Réinitialiser
            </button>
          </div>
        ) : null}

        {activeFilter.key === "proprete" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Afficher</div>
            <div className="flex flex-col gap-2">
              <Checkbox
                checked={filters.proprete.propre}
                onChange={(v) => setFilters((p) => ({ ...p, proprete: { ...p.proprete, propre: v } }))}
                label="Propre"
              />
              <Checkbox
                checked={filters.proprete.aNettoyer}
                onChange={(v) => setFilters((p) => ({ ...p, proprete: { ...p.proprete, aNettoyer: v } }))}
                label="À nettoyer"
              />
            </div>
            <button
              onClick={() => setFilters((p) => ({ ...p, proprete: { propre: true, aNettoyer: true } }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Réinitialiser
            </button>
          </div>
        ) : null}

        {activeFilter.key === "alerte" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Afficher</div>
            <div className="flex flex-col gap-2">
              <Checkbox
                checked={filters.alerte.ras}
                onChange={(v) => setFilters((p) => ({ ...p, alerte: { ...p.alerte, ras: v } }))}
                label="RAS"
              />
              <Checkbox
                checked={filters.alerte.jaune}
                onChange={(v) => setFilters((p) => ({ ...p, alerte: { ...p.alerte, jaune: v } }))}
                label="< 3 jours"
              />
              <Checkbox
                checked={filters.alerte.rouge}
                onChange={(v) => setFilters((p) => ({ ...p, alerte: { ...p.alerte, rouge: v } }))}
                label="≤ 1 jour"
              />
            </div>
            <button
              onClick={() => setFilters((p) => ({ ...p, alerte: { ras: true, jaune: true, rouge: true } }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Réinitialiser
            </button>
          </div>
        ) : null}

        {activeFilter.key === "emplacement" ? (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-700">Afficher</div>
            <div className="flex flex-col gap-2">
              <Checkbox
                checked={filters.emplacement.magasin}
                onChange={(v) => setFilters((p) => ({ ...p, emplacement: { ...p.emplacement, magasin: v } }))}
                label="Magasin"
              />
              <Checkbox
                checked={filters.emplacement.ligne}
                onChange={(v) => setFilters((p) => ({ ...p, emplacement: { ...p.emplacement, ligne: v } }))}
                label="Sur ligne"
              />
            </div>
            <button
              onClick={() => setFilters((p) => ({ ...p, emplacement: { magasin: true, ligne: true } }))}
              className="w-full rounded-2xl px-4 py-3 bg-gray-100 hover:bg-gray-200 font-extrabold text-gray-900 transition"
            >
              Réinitialiser
            </button>
          </div>
        ) : null}
      </Popover>

      <QrCodeModal
        isOpen={qrOpen}
        onClose={closeQr}
        title={qrEquip ? `QR équipement ${qrEquip.ref}` : "QR équipement"}
        subtitle={qrEquip ? qrEquip.description : ""}
        value={qrEquip ? qrEquip.qrValue : ""}
      />
    </div>
  );
}