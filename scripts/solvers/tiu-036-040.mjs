// Penghitung tiu-036..040: tabel relasi (analogi), enumerasi model (silogisme), brute force (analitis).
const only = (arr, label) => {
  if (arr.length !== 1) throw new Error(`${label}: solusi tidak unik: ${JSON.stringify(arr)}`);
  return arr[0];
};
function perms(a) {
  if (a.length < 2) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}

// Analogi bahan-hasil: [teks, relasi]
const kedelai = [
  ["Sawah : padi", "tempat-tanaman"],
  ["Susu : keju", "bahan-hasil olahan"],
  ["Petani : cangkul", "pelaku-alat"],
  ["Garam : asin", "zat-sifat"],
  ["Kopi : cangkir", "isi-wadah"],
];
// Analogi sebab-akibat: [teks, relasi, arah]
const kemarau = [
  ["Banjir : hujan", "sebab-akibat", "akibat-sebab"],
  ["Sawah : padi", "tempat-hasil", ""],
  ["Es : dingin", "benda-sifat", ""],
  ["Dokter : pasien", "pelaku-sasaran", ""],
  ["Kelalaian : kecelakaan", "sebab-akibat", "sebab-akibat"],
];

// Silogisme: enumerasi semua model atas semesta 4 elemen (himpunan boleh kosong).
const all = (x, y) => (x & ~y) === 0;
const none = (x, y) => (x & y) === 0;
const some = (x, y) => (x & y) !== 0;
const someNot = (x, y) => (x & ~y) !== 0;
function models(n = 4) {
  const out = [];
  for (let a = 0; a < 1 << n; a++) for (let b = 0; b < 1 << n; b++) for (let c = 0; c < 1 << n; c++) out.push({ a, b, c });
  return out;
}

export const solvers = {
  "tiu-036": () => only(kedelai.filter(([, r]) => r === "bahan-hasil olahan").map(([t]) => t), "036"),
  "tiu-037": () =>
    only(kemarau.filter(([, r, d]) => r === "sebab-akibat" && d === "sebab-akibat").map(([t]) => t), "037"),
  // a = pegawai magang, b = akses brankas, c = petugas verifikasi
  "tiu-038": () => {
    const ms = models().filter(({ a, b, c }) => none(a, b) && some(c, b));
    if (!ms.length) throw new Error("tidak ada model");
    const opsi = [
      ["Semua pegawai magang bukan petugas verifikasi", ({ a, c }) => none(a, c)],
      ["Sebagian pegawai magang adalah petugas verifikasi", ({ a, c }) => some(a, c)],
      ["Sebagian petugas verifikasi bukan pegawai magang", ({ a, c }) => someNot(c, a)],
      ["Semua petugas verifikasi memiliki akses brankas", ({ b, c }) => all(c, b)],
      ["Sebagian pegawai magang memiliki akses brankas", ({ a, b }) => some(a, b)],
    ];
    return only(opsi.filter(([, f]) => ms.every(f)).map(([t]) => t), "038");
  },
  // p[i] = hari (1=Senin..5=Jumat) untuk Rina, Sari, Tono, Umar, Vera
  "tiu-039": () => {
    const nama = ["Rina", "Sari", "Tono", "Umar", "Vera"];
    const valid = perms([1, 2, 3, 4, 5]).filter(
      (p) => p[0] < p[1] && p[2] === p[3] + 1 && p[4] !== 1 && p[4] !== 5 && p[1] < p[3]
    );
    if (valid.length < 2) throw new Error("harus ada lebih dari satu susunan valid");
    return only([...new Set(valid.map((p) => nama[p.indexOf(4)]))], "039");
  },
  // Dua tim beranggotakan tiga orang: Ani, Budi, Candra, Dina, Eka, Fajar (bit 1 = tim Y).
  "tiu-040": () => {
    const valid = [];
    for (let m = 0; m < 64; m++) {
      let c = 0;
      for (let i = 0; i < 6; i++) c += (m >> i) & 1;
      if (c !== 3) continue;
      const [A, B, C, D, E] = [0, 1, 2, 3, 4].map((i) => (m >> i) & 1);
      // Syarat 4: jika Ani satu tim dengan Candra, maka Budi satu tim dengan Eka.
      if (A !== B && C === D && E !== C && (A !== C || B === E)) valid.push(m);
    }
    if (valid.length < 2) throw new Error("harus ada lebih dari satu susunan valid");
    const same = (m, i, j) => ((m >> i) & 1) === ((m >> j) & 1);
    const opsi = [
      ["Ani dan Candra satu tim", 0, 2],
      ["Budi dan Dina satu tim", 1, 3],
      ["Ani dan Eka satu tim", 0, 4],
      ["Eka dan Fajar satu tim", 4, 5],
      ["Budi dan Fajar satu tim", 1, 5],
    ];
    return only(opsi.filter(([, i, j]) => valid.every((m) => same(m, i, j))).map(([t]) => t), "040");
  },
};
