// Simple localStorage-backed workflow store (static frontend friendly)
// - Keeps extra workflow fields without requiring backend changes.

const WF_KEY = "ep2_workflows_v1";

function safeParse(raw, fallback) {
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function loadAll() {
  if (typeof window === "undefined") return {};
  return safeParse(localStorage.getItem(WF_KEY) || "{}", {});
}

function saveAll(all) {
  if (typeof window === "undefined") return;
  localStorage.setItem(WF_KEY, JSON.stringify(all));
}

function nowISO() {
  return new Date().toISOString();
}

export function getWorkflow(requestId) {
  const all = loadAll();
  const base = {
    requestId,
    retrieveScannedRefs: [],
    retrieveValidatedAt: null,
    reportGeneratedAt: null,
    lineReceivedAt: null,
    lineReceivedBy: null,
    ofCode: null,
    ofAssociatedAt: null
  };
  return { ...base, ...(all?.[requestId] || {}) };
}

export function patchWorkflow(requestId, patch) {
  const all = loadAll();
  const current = getWorkflow(requestId);
  const next = { ...current, ...patch, requestId };
  all[requestId] = next;
  saveAll(all);
  return next;
}

export function addRetrieveScan(requestId, equipmentRef) {
  const wf = getWorkflow(requestId);
  const set = new Set(wf.retrieveScannedRefs || []);
  set.add(equipmentRef);
  return patchWorkflow(requestId, { retrieveScannedRefs: Array.from(set) });
}

export function removeRetrieveScan(requestId, equipmentRef) {
  const wf = getWorkflow(requestId);
  const next = (wf.retrieveScannedRefs || []).filter((x) => x !== equipmentRef);
  return patchWorkflow(requestId, { retrieveScannedRefs: next });
}

export function validateRetrieval(requestId) {
  return patchWorkflow(requestId, { retrieveValidatedAt: nowISO() });
}

export function markReportGenerated(requestId) {
  return patchWorkflow(requestId, { reportGeneratedAt: nowISO() });
}

export function markLineReceived(requestId, { by }) {
  return patchWorkflow(requestId, { lineReceivedAt: nowISO(), lineReceivedBy: by || null });
}

export function associateOF(requestId, { ofCode }) {
  return patchWorkflow(requestId, { ofCode: ofCode || null, ofAssociatedAt: nowISO() });
}
