// Penghitung tiu-021..025: tabel relasi (analogi) dan enumerasi model himpunan (silogisme).
const only = (arr, label) => {
  if (arr.length !== 1) throw new Error(`${label}: solusi tidak unik: ${JSON.stringify(arr)}`);
  return arr[0];
};

// Analogi: tiap opsi dimodelkan sebagai pasangan dengan atribut relasi eksplisit.
const alatUkur = [ // [teks opsi, alat, objek, alatMengukurObjek]
  ["Kompas : peta", "kompas", "peta", false],
  ["Gelas : air", "gelas", "air", false],
  ["Kalkulator : angka", "kalkulator", "angka", false],
  ["Meteran : panjang", "meteran", "panjang", true],
  ["Pensil : tulisan", "pensil", "tulisan", false],
];
const derajat = [ // [teks, dimensiSama, arah: +1 yang kedua lebih kuat, -1 lebih lemah, 0 tak berlaku]
  ["Sejuk : dingin", true, +1],
  ["Dingin : sejuk", true, -1],
  ["Terang : gelap", true, 0],
  ["Lari : jalan", true, -1],
  ["Haus : minum", false, 0],
];
const kendali = [ // [teks, pelaku mengendalikan sarana yang disebut]
  ["Pilot : bandara", false],
  ["Masinis : kereta api", true],
  ["Nelayan : ikan", false],
  ["Dalang : penonton", false],
  ["Guru : kapur", false],
];

// Silogisme: enumerasi semua model (himpunan boleh kosong) atas semesta 4 elemen.
function models(n = 4) {
  const subs = [];
  for (let m = 0; m < 1 << n; m++) subs.push(m);
  const out = [];
  for (const a of subs) for (const b of subs) for (const c of subs) out.push({ a, b, c });
  return out;
}
const all = (x, y) => (x & ~y) === 0;      // semua x adalah y
const none = (x, y) => (x & y) === 0;      // tidak ada x yang y
const some = (x, y) => (x & y) !== 0;      // sebagian x adalah y
const someNot = (x, y) => (x & ~y) !== 0;  // sebagian x bukan y
function silo(premis, opsi) {
  const ms = models().filter(premis);
  if (!ms.length) throw new Error("tidak ada model");
  return only(opsi.filter(([, f]) => ms.every(f)).map(([t]) => t), "silogisme");
}

export const solvers = {
  "tiu-021": () => only(alatUkur.filter(([, , , ok]) => ok).map(([t]) => t), "021"),
  "tiu-022": () => only(derajat.filter(([, same, d]) => same && d === +1).map(([t]) => t), "022"),
  "tiu-023": () => only(kendali.filter(([, ok]) => ok).map(([t]) => t), "023"),
  // a = arsip, b = teliti, c = ceroboh
  "tiu-024": () => silo(
    ({ a, b, c }) => all(a, b) && none(b, c),
    [
      ["Sebagian pegawai teliti bukan pegawai arsip", ({ a, b }) => someNot(b, a)],
      ["Semua pegawai teliti adalah pegawai arsip", ({ a, b }) => all(b, a)],
      ["Sebagian pegawai ceroboh adalah pegawai arsip", ({ a, c }) => some(c, a)],
      ["Sebagian pegawai ceroboh bukan pegawai arsip", ({ a, c }) => someNot(c, a)],
      ["Tidak ada pegawai arsip yang ceroboh", ({ a, c }) => none(a, c)],
    ]),
  // a = auditor, b = kontrak, c = bersertifikat
  "tiu-025": () => silo(
    ({ a, b, c }) => some(a, b) && all(b, c),
    [
      ["Semua auditor adalah pemegang sertifikat", ({ a, c }) => all(a, c)],
      ["Semua pemegang sertifikat adalah pegawai kontrak", ({ b, c }) => all(c, b)],
      ["Sebagian pemegang sertifikat adalah auditor", ({ a, c }) => some(c, a)],
      ["Tidak ada auditor yang bukan pemegang sertifikat", ({ a, c }) => !someNot(a, c)],
      ["Sebagian auditor bukan pemegang sertifikat", ({ a, c }) => someNot(a, c)],
    ]),
};
