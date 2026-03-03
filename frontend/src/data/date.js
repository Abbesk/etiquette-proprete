export function toDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function formatFR(date, withTime = false) {
  const d = typeof date === "string" ? toDate(date) : date;
  if (!d) return "—";
  const opts = withTime
    ? { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }
    : { year: "numeric", month: "2-digit", day: "2-digit" };
  return new Intl.DateTimeFormat("fr-FR", opts).format(d);
}

export function daysRemaining(untilISO, now = new Date()) {
  const until = toDate(untilISO);
  if (!until) return null;
  const ms = until.getTime() - now.getTime();
  return Math.ceil(ms / 86400000);
}

export function isValidClean(untilISO, now = new Date()) {
  const until = toDate(untilISO);
  if (!until) return false;
  return until.getTime() >= now.getTime();
}

export function alertLevel(untilISO, now = new Date()) {
  const d = daysRemaining(untilISO, now);
  if (d === null) return "inconnu";
  if (d <= 1) return "rouge";
  if (d < 3) return "jaune";
  return "ok";
}