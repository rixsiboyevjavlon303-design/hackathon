const MINUTE = 60_000;

export function parseTime(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function toTimeString(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function buildSlots(startTime: string, endTime: string, duration: number): string[] {
  const start = parseTime(startTime);
  const end = parseTime(endTime);
  const slots: string[] = [];
  for (let t = start; t + duration <= end; t += duration) {
    slots.push(toTimeString(t));
  }
  return slots;
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function parseDateKey(key: string): Date | null {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  if (date.getDate() !== d) return null;
  return date;
}

export function slotDateTime(dateKey: string, time: string): Date | null {
  const date = parseDateKey(dateKey);
  if (!date) return null;
  const minutes = parseTime(time);
  const result = new Date(date.getTime() + minutes * MINUTE);
  return result;
}

export function isSlotPast(date: Date, time: string): boolean {
  const minutes = parseTime(time);
  const slotDate = new Date(date.getTime() + minutes * MINUTE);
  return slotDate.getTime() <= Date.now();
}

export function nextDays(count: number): string[] {
  const out: string[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    out.push(dateKey(new Date(base.getTime() + i * 86400000)));
  }
  return out;
}
