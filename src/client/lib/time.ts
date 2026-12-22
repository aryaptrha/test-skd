export function remainingMs(endsAt: number, serverOffset: number): number {
  return Math.max(0, endsAt - (Date.now() + serverOffset));
}
export function formatClock(ms: number): string {
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
}
/** Ambang peringatan (menit) terkecil yang sudah terlewati dan belum diperingatkan, atau null. */
export function dueWarning(remaining: number, warnAtMinutes: number[], warned: number[]): number | null {
  if (remaining <= 0) return null;
  const due = warnAtMinutes.filter((m) => remaining <= m * 60_000 && !warned.includes(m));
  return due.length ? Math.min(...due) : null;
}
export function formatDate(ts: number): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(ts);
}
export function formatDuration(ms: number): string {
  const m = Math.max(1, Math.round(ms / 60000));
  return `${m} menit`;
}
