// Penghitung tiu-033..035: soal figural dimodelkan dengan parameter simbolik tiap opsi.
const only = (arr, label) => {
  if (arr.length !== 1) throw new Error(`${label}: solusi tidak unik: ${JSON.stringify(arr)}`);
  return arr[0];
};

// tiu-033: tiap opsi = {sisi, isi, titik, puncak}. Kandidat sifat dicoba semua;
// sifat valid bila tepat 4 opsi sama dan 1 beda. Hanya satu sifat boleh valid.
const opsi33 = [
  ["Segi enam beraturan kosong tanpa titik, puncak di atas", { sisi: 6, isi: "kosong", titik: false, puncak: "atas" }],
  ["Segi lima beraturan penuh tanpa titik, puncak di atas", { sisi: 5, isi: "penuh", titik: false, puncak: "atas" }],
  ["Segi lima beraturan berarsir tipis dengan titik di tengah, puncak di bawah", { sisi: 5, isi: "tipis", titik: true, puncak: "bawah" }],
  ["Segi lima beraturan kosong dengan titik di tengah, puncak di atas", { sisi: 5, isi: "kosong", titik: true, puncak: "atas" }],
  ["Segi lima beraturan kosong tanpa titik, puncak di bawah", { sisi: 5, isi: "kosong", titik: false, puncak: "bawah" }],
];

// tiu-034: panah (arah derajat searah jarum jam dari kanan, dalam koordinat layar),
// titik (sudut letak titik), bingkai, isi panah.
const opsi34 = [
  ["Lingkaran berisi panah penuh ke kanan-atas dan titik di kanan-atas", { bingkai: "lingkaran", isi: "penuh", panah: 315, titik: 315 }],
  ["Persegi berisi panah kosong ke kanan-bawah dan titik di kanan-bawah", { bingkai: "persegi", isi: "kosong", panah: 45, titik: 45 }],
  ["Persegi berisi panah penuh ke kiri-bawah dan titik di kiri-bawah", { bingkai: "persegi", isi: "penuh", panah: 135, titik: 135 }],
  ["Lingkaran berisi panah penuh ke kiri-atas dan titik di kanan-bawah", { bingkai: "lingkaran", isi: "penuh", panah: 225, titik: 45 }],
  ["Lingkaran berisi panah kosong ke atas dan titik di atas", { bingkai: "lingkaran", isi: "kosong", panah: 270, titik: 270 }],
];

function satuYangBeda(opsi, sifat, label) {
  // Kembalikan indeks opsi yang menyimpang jika sifat membagi 4 lawan 1; selain itu null.
  const nilai = opsi.map(([, p]) => JSON.stringify(sifat(p)));
  const hitung = {};
  nilai.forEach((v) => (hitung[v] = (hitung[v] ?? 0) + 1));
  const ukuran = Object.values(hitung).sort();
  if (ukuran.length === 2 && ukuran[0] === 1 && ukuran[1] === 4) {
    return nilai.findIndex((v) => hitung[v] === 1);
  }
  return null;
}

function cariBeda(opsi, sifatSifat, label) {
  const hasil = [];
  for (const [nama, fn] of Object.entries(sifatSifat)) {
    const idx = satuYangBeda(opsi, fn, label);
    if (idx !== null) hasil.push({ nama, idx });
  }
  const hanya = only(hasil, label);
  return opsi[hanya.idx][0];
}

// tiu-035: aturan deret. Gambar ke-i (0..4): putaran = 90*i derajat searah jarum jam (mod 360),
// lingkaran penuh bila i genap. Gambar ke-5 (indeks 5) dicari.
const deret35 = [[0, true], [90, false], [180, true], [270, false], [0, true]]; // diperiksa terhadap aturan
const opsi35 = [
  ["Huruf L diputar 180 derajat searah jarum jam, lingkaran kecil kosong", { rot: 180, penuh: false }],
  ["Huruf L diputar 90 derajat searah jarum jam, lingkaran kecil kosong", { rot: 90, penuh: false }],
  ["Huruf L diputar 90 derajat searah jarum jam, lingkaran kecil penuh", { rot: 90, penuh: true }],
  ["Huruf L diputar 270 derajat searah jarum jam, lingkaran kecil kosong", { rot: 270, penuh: false }],
  ["Huruf L tegak seperti semula, lingkaran kecil kosong", { rot: 0, penuh: false }],
];
const harapan35 = (i) => ({ rot: (90 * i) % 360, penuh: i % 2 === 0 });

export const solvers = {
  "tiu-033": () =>
    cariBeda(opsi33, {
      sisi: (p) => p.sisi,
      isi: (p) => p.isi,
      titik: (p) => p.titik,
      puncak: (p) => p.puncak,
    }, "tiu-033"),

  "tiu-034": () =>
    cariBeda(opsi34, {
      bingkai: (p) => p.bingkai,
      isi: (p) => p.isi,
      arahPanah: (p) => p.panah,
      titikDiDepan: (p) => p.titik === p.panah,
    }, "tiu-034"),

  "tiu-035": () => {
    deret35.forEach(([rot, penuh], i) => {
      const h = harapan35(i);
      if (h.rot !== rot || h.penuh !== penuh) throw new Error(`deret tidak sesuai aturan pada gambar ${i + 1}`);
    });
    const h = harapan35(deret35.length);
    return only(opsi35.filter(([, p]) => p.rot === h.rot && p.penuh === h.penuh), "tiu-035")[0];
  },
};
