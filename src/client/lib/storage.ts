// localStorage dengan try/catch: mode privat atau data situs yang diblokir tidak boleh menghentikan ujian.
export function lsGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export function lsSet(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function lsDel(key: string): void {
  try { localStorage.removeItem(key); } catch { /* abaikan */ }
}

export const storageKeys = {
  staticPart: (id: string) => `skd:q:${id}`, // soal, percobaan, profil: ditulis sekali
  localPart: (id: string) => `skd:a:${id}`, // jawaban, antrean, posisi: ditulis tiap perubahan
};
