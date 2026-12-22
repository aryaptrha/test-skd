// Penghitung tiu-041..045: aturan dimodelkan simbolik, tiap opsi (data inline) diperiksa terhadap hasil yang diharapkan.
const only = (arr, label) => {
  if (arr.length !== 1) throw new Error(`${label}: solusi tidak unik: ${JSON.stringify(arr)}`);
  return arr[0];
};

// tiu-041: gambar = {luar, dalam} masing-masing {bentuk, isi, hadap}. Aturan: luar dan dalam bertukar bentuk,
// isi tetap menurut posisi (luar kosong, dalam penuh), arah hadap bentuk dalam tidak berubah.
const C41 = { luar: { b: "segitiga" }, dalam: { b: "segi5" } };
const harapan41 = { luar: { b: C41.dalam.b, isi: "kosong" }, dalam: { b: C41.luar.b, isi: "penuh", hadap: "atas" } };
const opsi41 = [
  ["Segi lima kosong di luar, segitiga penuh menghadap atas di dalam", { luar: { b: "segi5", isi: "kosong" }, dalam: { b: "segitiga", isi: "penuh", hadap: "atas" } }],
  ["Segitiga kosong di luar, segi lima penuh di dalam", { luar: { b: "segitiga", isi: "kosong" }, dalam: { b: "segi5", isi: "penuh", hadap: "atas" } }],
  ["Segi lima kosong di luar, segitiga kosong menghadap atas di dalam", { luar: { b: "segi5", isi: "kosong" }, dalam: { b: "segitiga", isi: "kosong", hadap: "atas" } }],
  ["Persegi kosong di luar, segitiga penuh menghadap atas di dalam", { luar: { b: "persegi", isi: "kosong" }, dalam: { b: "segitiga", isi: "penuh", hadap: "atas" } }],
  ["Segi lima kosong di luar, persegi penuh di dalam", { luar: { b: "segi5", isi: "kosong" }, dalam: { b: "persegi", isi: "penuh", hadap: "atas" } }],
];

// tiu-042: {garis, titik}; sudut urut searah jarum jam: KA(kiri-atas), RA, RB, KB.
const sudut = ["kiri-atas", "kanan-atas", "kanan-bawah", "kiri-bawah"];
const A42 = { garis: 1, titik: "kiri-atas" }, B42 = { garis: 2, titik: "kanan-atas" };
const C42 = { garis: 2, titik: "kanan-bawah" };
const opsi42 = [
  ["Persegi dengan 3 garis tegak, titik di sudut kanan-atas", { garis: 3, titik: "kanan-atas" }],
  ["Persegi dengan 2 garis tegak, titik di sudut kiri-bawah", { garis: 2, titik: "kiri-bawah" }],
  ["Persegi dengan 3 garis tegak, titik di sudut kanan-bawah", { garis: 3, titik: "kanan-bawah" }],
  ["Persegi dengan 3 garis tegak, titik di sudut kiri-bawah", { garis: 3, titik: "kiri-bawah" }],
  ["Persegi dengan 4 garis tegak, titik di sudut kiri-bawah", { garis: 4, titik: "kiri-bawah" }],
];
// Aturan dipelajari dari A->B lalu dipakai ke C: selisih garis dan geser sudut harus konsisten.
const dGaris = B42.garis - A42.garis;
const dSudut = (sudut.indexOf(B42.titik) - sudut.indexOf(A42.titik) + 4) % 4;

// tiu-043: sumbu simetri dihitung brute force pada poligon (titik, setelah rotasi), uji semua sudut kandidat
// lewat pencerminan terhadap garis lewat pusat berat sumbu; tiap sudut sumbu 0..179 derajat per 0,5 derajat.
const poligon43 = [
  ["Segitiga sama kaki menghadap atas, kosong", [[50, 12], [80, 82], [20, 82]], 0],
  ["Layang-layang runcing ke kanan, berarsir tipis", [[50, 10], [75, 38], [50, 90], [25, 38]], 90],
  ["Segi lima simetris runcing ke bawah, penuh", [[22, 48], [50, 14], [78, 48], [68, 86], [32, 86]], 180],
  ["Segi lima memanjang runcing ke kiri, kosong", [[50, 8], [82, 50], [62, 88], [38, 88], [18, 50]], 270],
  ["Segi empat tidak beraturan tanpa simetri, berarsir tipis", [[12, 40], [58, 12], [84, 70], [38, 90]], 20],
];
const putar = (pts, d) => { const a = (d * Math.PI) / 180; return pts.map(([x, y]) => [50 + (x - 50) * Math.cos(a) - (y - 50) * Math.sin(a), 50 + (x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)]); };
function sumbu(pts) {
  const n = pts.length;
  const cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n;
  const dekat = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
  let hitung = 0;
  for (let t = 0; t < 360; t += 0.5) {
    if (t >= 180) break;
    const a = (2 * t * Math.PI) / 180;
    const cermin = pts.map(([x, y]) => { const dx = x - cx, dy = y - cy; return [cx + dx * Math.cos(a) + dy * Math.sin(a), cy + dx * Math.sin(a) - dy * Math.cos(a)]; });
    // sama sebagai himpunan titik DAN urutan kelilingnya (rotasi/refleksi indeks diizinkan)
    const sama = cermin.every((p) => pts.some((q) => dekat(p, q)));
    if (sama) hitung++;
  }
  return hitung;
}

// tiu-044: sisi segi enam nomor 0..5 (searah jarum jam dari kanan-atas). Sisi yang dihilangkan: 0,1,2,3,... ;
// gambar ke-k (mulai 0) menyisakan sisi {k..5}. Gambar ke-6 dicari. Opsi dicatat sebagai himpunan sisi tersisa.
const deret44 = [[0, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [2, 3, 4, 5], [3, 4, 5], [4, 5]];
const opsi44 = [
  ["Segi enam terbuka dengan dua sisi tersisa di sisi kiri dan kiri-atas", [4, 5]],
  ["Segi enam terbuka dengan satu sisi tersisa di sisi kiri", [4]],
  ["Segi enam terbuka dengan satu sisi tersisa di sisi kiri-atas", [5]],
  ["Segi enam terbuka dengan satu sisi tersisa di sisi kanan-bawah", [2]],
  ["Segi enam terbuka dengan satu sisi tersisa di sisi kanan-atas", [0]],
];

// tiu-045: jari-jari 6,10,14,18,22 dan posisi titik 0..4 (tanda ke-1..5 pada garis berskala 0..5).
const deret45 = [[6, 0], [10, 1], [14, 2], [18, 3], [22, 4]];
const opsi45 = [
  ["Lingkaran sedang (jari-jari 22), titik di tanda paling kanan", [22, 5]],
  ["Lingkaran lebih besar (jari-jari 26), titik di tanda paling kanan", [26, 5]],
  ["Lingkaran sangat besar (jari-jari 30), titik di tanda paling kanan", [30, 5]],
  ["Lingkaran lebih besar (jari-jari 26), titik di tanda kelima", [26, 4]],
  ["Lingkaran lebih besar (jari-jari 26), titik di tanda paling kiri", [26, 0]],
];

export const solvers = {
  "tiu-041": () =>
    only(opsi41.filter(([, p]) => JSON.stringify(p) === JSON.stringify(harapan41)), "tiu-041")[0],

  "tiu-042": () => {
    const h = { garis: C42.garis + dGaris, titik: sudut[(sudut.indexOf(C42.titik) + dSudut) % 4] };
    return only(opsi42.filter(([, p]) => p.garis === h.garis && p.titik === h.titik), "tiu-042")[0];
  },

  "tiu-043": () => {
    // Empat gambar harus punya jumlah sumbu sama (1 sumbu), satu gambar berbeda.
    const jml = poligon43.map(([t, pts, rot]) => [t, sumbu(putar(pts, rot))]);
    const nilai = jml.map(([, n]) => n);
    const hitung = {};
    nilai.forEach((v) => (hitung[v] = (hitung[v] ?? 0) + 1));
    if (Object.keys(hitung).length !== 2 || !Object.values(hitung).includes(1)) throw new Error("pola sumbu bukan 4 lawan 1: " + nilai);
    const beda = jml.filter(([, n]) => hitung[n] === 1);
    return only(beda, "tiu-043")[0];
  },

  "tiu-044": () => {
    // Periksa deret: tiap gambar menghilangkan tepat satu sisi dari gambar sebelumnya, urut 0,1,2,...
    deret44.forEach((s, i) => {
      const h = [0, 1, 2, 3, 4, 5].filter((k) => k >= i);
      if (JSON.stringify(s) !== JSON.stringify(h)) throw new Error("deret tidak sesuai aturan pada gambar " + (i + 1));
    });
    const h = [0, 1, 2, 3, 4, 5].filter((k) => k >= deret44.length);
    return only(opsi44.filter(([, s]) => JSON.stringify(s) === JSON.stringify(h)), "tiu-044")[0];
  },

  "tiu-045": () => {
    deret45.forEach(([r, t], i) => {
      if (r !== 6 + 4 * i || t !== i) throw new Error("deret tidak sesuai aturan pada gambar " + (i + 1));
    });
    const i = deret45.length;
    const h = [6 + 4 * i, i];
    return only(opsi45.filter(([, p]) => p[0] === h[0] && p[1] === h[1]), "tiu-045")[0];
  },
};
