/** Selisih jam server terhadap klien (ms). Dibaca sekali saat memuat percobaan. */
export function serverOffset(serverNow: number, clientNow: number): number {
  return serverNow - clientNow;
}

/** Sisa waktu (ms), tidak pernah negatif. */
export function remainingMs(endsAt: number, clientNow: number, offset: number): number {
  return Math.max(0, endsAt - (clientNow + offset));
}

export function isExpired(endsAt: number, clientNow: number, offset: number): boolean {
  return remainingMs(endsAt, clientNow, offset) <= 0;
}

/**
 * Ambang peringatan (menit) yang harus muncul sekarang, atau null.
 * Mengembalikan ambang terkecil yang sudah terlewati dan belum diperingatkan. Pemanggil sebaiknya menandai
 * semua ambang >= nilai itu sebagai sudah diperingatkan, agar peringatan yang terlewat tidak muncul susulan.
 */
export function shouldWarn(remaining: number, warnAtMinutes: number[], alreadyWarned: number[]): number | null {
  if (remaining <= 0) return null;
  const due = warnAtMinutes.filter((m) => remaining <= m * 60_000 && !alreadyWarned.includes(m));
  return due.length ? Math.min(...due) : null;
}
