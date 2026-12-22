const prima = (n) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
const rel = (p, q) => (p > q ? "P lebih besar dari Q" : p < q ? "P lebih kecil dari Q" : "P sama dengan Q");

export const solvers = {
  // enumerasi semua p < 100 yang memenuhi tiga bilangan prima p, p+2, p+6
  "tiu-046": () => {
    const hasil = [];
    for (let p = 1; p < 100; p++) if (prima(p) && prima(p + 2) && prima(p + 6)) hasil.push(p);
    return hasil.length;
  },
  // enumerasi semua pembagi 360 yang habis dibagi 6
  "tiu-047": () => {
    let n = 0;
    for (let d = 1; d <= 360; d++) if (360 % d === 0 && d % 6 === 0) n++;
    return n;
  },
  // cari semua kubik (a n^3 + b n^2 + c n + d)/6 berkoefisien bulat yang cocok dengan 6 suku, lalu prediksi suku ke-7
  "tiu-048": () => {
    const s = [2, 3, 7, 16, 32, 57];
    const hasil = new Set();
    for (let a = -60; a <= 60; a++)
      for (let b = -200; b <= 200; b++)
        for (let c = -300; c <= 300; c++) {
          const d = 6 * s[0] - (a + b + c);
          const f = (n) => a * n ** 3 + b * n ** 2 + c * n + d;
          let ok = true;
          for (let n = 2; n <= 6 && ok; n++) if (f(n) !== 6 * s[n - 1]) ok = false;
          if (ok) {
            if (f(7) % 6 !== 0) throw new Error("suku ke-7 tidak bulat");
            hasil.add(f(7) / 6);
          }
        }
    if (hasil.size !== 1) throw new Error("tidak unik: " + [...hasil].join(","));
    return [...hasil][0];
  },
  // simulasi data mentah dua kelas
  "tiu-049": () => {
    const semua = [...Array(20).fill(72), ...Array(30).fill(68)];
    const jumlah = semua.reduce((x, y) => x + y, 0);
    const q = (72 + 68) / 2;
    return rel(jumlah, q * semua.length);
  },
  // enumerasi umur sekarang ayah dan anak, lalu cari t pertama
  "tiu-050": () => {
    const sol = [];
    for (let c = 1; c <= 100; c++)
      for (let a = c + 1; a <= 120; a++)
        if (a - 5 === 6 * (c - 5) && c > 5 && a + 4 === 3 * (c + 4)) sol.push([a, c]);
    if (sol.length !== 1) throw new Error("umur tidak unik");
    const [a, c] = sol[0];
    const ts = [];
    for (let t = 0; t <= 100; t++) if (a + t === 2 * (c + t)) ts.push(t);
    if (ts.length !== 1) throw new Error("t tidak unik");
    return ts[0];
  },
};
