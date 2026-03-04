import type { EventInput } from "@fullcalendar/core";

export const STORAGE_KEY = "daily-next:month-calendar-events:v1";

export function formatYmd(d: Date) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function formatDateTime(d: Date) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatAllDayRange(start: Date, endExclusive?: Date | null) {
  if (!endExclusive) return formatYmd(start);
  const endInclusive = new Date(endExclusive.getTime() - 24 * 60 * 60 * 1000);
  const a = formatYmd(start);
  const b = formatYmd(endInclusive);
  return a === b ? a : `${a} ~ ${b}`;
}

export function addDays(d: Date, days: number) {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}

export function safeParseEvents(raw: string | null): EventInput[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Keep it permissive: FullCalendar will validate shape at render-time.
    return parsed as EventInput[];
  } catch {
    return [];
  }
}

export function getUuid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function toDateInputValue(d: Date) {
  // yyyy-MM-dd (local)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function toDateTimeLocalInputValue(d: Date) {
  // yyyy-MM-ddTHH:mm (local)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(
    d.getDate()
  )}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function parseDateInputValue(v: string) {
  // Treat as local midnight.
  const [y, m, d] = v.split("-").map((x) => Number(x));
  if (!y || !m || !d) return undefined;
  const dt = new Date(y, m - 1, d, 0, 0, 0, 0);
  if (Number.isNaN(dt.getTime())) return undefined;
  return dt;
}

export function parseDateTimeLocalInputValue(v: string) {
  // Treat as local time.
  // Format: yyyy-MM-ddTHH:mm
  const [datePart, timePart] = v.split("T");
  if (!datePart || !timePart) return undefined;
  const [y, m, d] = datePart.split("-").map((x) => Number(x));
  const [hh, mm] = timePart.split(":").map((x) => Number(x));
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return undefined;
  const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
  if (Number.isNaN(dt.getTime())) return undefined;
  return dt;
}

