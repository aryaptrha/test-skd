// Model simbolik: bentuk = {shape, rot (derajat searah jarum jam), mirror (kiri-kanan, diterapkan sebelum rotasi), fill}
const norm = (o) => ({ shape: o.shape, rot: (((o.rot ?? 0) % 360) + 360) % 360, mirror: !!o.mirror, fill: o.fill });
const same = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
const pick = (expected, opts) => {
  const hit = opts.filter((o) => same(o.p, expected));
  if (hit.length !== 1) throw new Error("solusi tidak unik: " + hit.length);
  return hit[0].text;
};

// tiu-031: aturan = rotasi 90 derajat searah jarum jam
const rotRule = (o) => ({ ...norm(o), rot: norm(o).rot + 90 });
const c1 = { shape: "tri", rot: 0, fill: "none" };
const opts1 = [
  { text: "Segitiga siku-siku bersudut siku di kanan-bawah, sisi tegak panjang di kanan, titik dekat sudut siku", p: { shape: "tri", rot: 270, fill: "none" } },
  { text: "Segitiga siku-siku bersudut siku di kanan-atas, sisi datar panjang di atas, titik dekat sudut siku", p: { shape: "tri", rot: 180, fill: "none" } },
  { text: "Segitiga siku-siku bersudut siku di kiri-atas, sisi tegak panjang di kiri, titik dekat sudut siku", p: { shape: "tri", rot: 90, fill: "none" } },
  { text: "Segitiga siku-siku bersudut siku di kiri-bawah, sisi datar panjang di bawah, titik dekat sudut siku", p: { shape: "tri", rot: 0, fill: "none" } },
  { text: "Segitiga siku-siku bersudut siku di kanan-atas, sisi tegak panjang di kanan, titik dekat sudut siku", p: { shape: "tri", rot: 90, mirror: true, fill: "none" } },
];
// verifikasi aturan pada pasangan A->B
const A1 = { shape: "L", rot: 0, fill: "none" }, B1 = { shape: "L", rot: 90, fill: "none" };
// tiu-032: aturan = cermin kiri-kanan + isi kosong -> penuh
const mirrorFill = (o) => ({ ...norm(o), mirror: !norm(o).mirror, fill: "solid" });
const A2 = { shape: "flag", fill: "none" }, B2 = { shape: "flag", mirror: true, fill: "solid" };
const c2 = { shape: "stair", fill: "none" };
const opts2 = [
  { text: "Bangun bertangga bersisi tinggi di kanan, terisi penuh", p: { shape: "stair", fill: "solid" } },
  { text: "Bangun bertangga bersisi tinggi di kiri, kosong", p: { shape: "stair", mirror: true, fill: "none" } },
  { text: "Bangun bertangga terbalik atas-bawah (sisi datar lebar di atas, tinggi di kanan), terisi penuh", p: { shape: "stair", rot: 180, mirror: true, fill: "solid" } },
  { text: "Bangun bertangga bersisi tinggi di kiri, terisi samar (abu-abu muda)", p: { shape: "stair", mirror: true, fill: "light" } },
  { text: "Bangun bertangga bersisi tinggi di kiri, terisi penuh", p: { shape: "stair", mirror: true, fill: "solid" } },
];

export const solvers = {
  "tiu-031": () => {
    if (!same(rotRule(A1), B1)) throw new Error("aturan A->B tidak cocok");
    return pick(rotRule(c1), opts1);
  },
  "tiu-032": () => {
    if (!same(mirrorFill(A2), B2)) throw new Error("aturan A->B tidak cocok");
    return pick(mirrorFill(c2), opts2);
  },
};
