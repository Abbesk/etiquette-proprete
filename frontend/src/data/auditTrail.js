// Local audit trail (static frontend friendly)
// Stores a capped list of workflow events in localStorage.

const AUDIT_KEY = "ep2_audit_v1";
const MAX_EVENTS = 600;

function safeParse(raw, fallback) {
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function load() {
  if (typeof window === "undefined") return [];
  return safeParse(localStorage.getItem(AUDIT_KEY) || "[]", []);
}

function save(events) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUDIT_KEY, JSON.stringify(events));
}

function nowISO() {
  return new Date().toISOString();
}

function uid() {
  // fast-enough uid for local audit trail
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function addAuditEvent(evt) {
  const events = load();
  const next = [
    {
      id: uid(),
      ts: nowISO(),
      ...evt
    },
    ...events
  ].slice(0, MAX_EVENTS);
  save(next);
  return next;
}

export function getAuditEvents() {
  return load();
}

export function clearAuditEvents() {
  save([]);
}
