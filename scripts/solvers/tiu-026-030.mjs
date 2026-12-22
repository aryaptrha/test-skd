function perms(a) {
  if (a.length < 2) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}
const seats = (n) => perms(Array.from({ length: n }, (_, i) => i + 1));
const uniq = (set) => {
  if (set.size !== 1) throw new Error("jawaban tidak unik: " + [...set].join(","));
  return [...set][0];
};
const rel = (p, q) => (p > q ? "P lebih besar dari Q" : p < q ? "P lebih kecil dari Q" : "P sama dengan Q");

export const solvers = {
  // p[i] = urutan orang i: Andi, Bayu, Citra, Dewi, Eko, Fani
  "tiu-026": () => {
    const nama = ["Andi", "Bayu", "Citra", "Dewi", "Eko", "Fani"];
    const valid = seats(6).filter(
      (p) => p[0] < p[2] && p[1] === p[3] + 1 && p[4] !== 1 && p[4] !== 6 && p[5] === p[0] - 1 && p[2] < p[3]
    );
    if (!valid.length) throw new Error("tidak ada susunan valid");
    return uniq(new Set(valid.map((p) => nama[p.indexOf(p[1] - 1)])));
  },
  // p[i] = kursi orang i: Andi, Bayu, Citra, Dewi, Eko
  "tiu-027": () => {
    const nama = ["Andi", "Bayu", "Citra", "Dewi", "Eko"];
    const valid = seats(5).filter(
      (p) => Math.abs(p[0] - p[1]) === 1 && p[2] < p[3] && Math.abs(p[3] - p[4]) > 1 && p[0] < p[2] && p[4] !== 1
    );
    if (!valid.length) throw new Error("tidak ada susunan valid");
    return uniq(new Set(valid.map((p) => nama[p.indexOf(3)])));
  },
  "tiu-028": () => {
    let a = 1250000;
    a = a - (a * 20) / 100;
    a = a - (a * 10) / 100;
    const b = 1250000 - (1250000 * 30) / 100;
    return Math.abs(a - b);
  },
  "tiu-029": () => {
    const set = new Set();
    for (let x = 0; x <= 5; x++) set.add(rel(x * x + 3, 4 * x));
    return set.size > 1 ? "Hubungan P dan Q tidak dapat ditentukan" : [...set][0];
  },
  "tiu-030": () => {
    const p = 1600 * 0.6 * 0.25;
    const q = (150 + 210 + 360) / 3;
    return rel(Math.round(p * 1e6), Math.round(q * 1e6));
  },
};
