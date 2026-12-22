// Verifikasi bank soal: skema, topik resmi, duplikat, bobot TKP, dan kunci jawaban.
// Jalankan: node scripts/verify-questions.mjs [berkas.json ...]
// Tanpa argumen: semua content/questions/*.json.
//
// Penghitung independen dimuat dari scripts/solvers/*.mjs (export const solvers = {...}).
// Setiap soal TIU wajib punya penghitung yang memakai metode BERBEDA dari pembahasan.
// Soal TWK dan TKP tidak bisa dihitung: TWK dicek kelengkapan referensinya, TKP dicek bobotnya.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Konfigurasi sementara. Akan pindah ke profil ujian (content/profiles/*.json).
const KOMPONEN = ["twk", "tiu", "tkp"];
const TOPIK = {
  twk: ["nasionalisme", "integritas", "bela-negara", "pilar-negara", "bahasa-negara"],
  tiu: [
    "verbal-analogi", "verbal-silogisme", "verbal-analitis",
    "numerik-berhitung", "numerik-deret-angka", "numerik-perbandingan-kuantitatif", "numerik-soal-cerita",
    "figural-analogi", "figural-ketidaksamaan", "figural-serial",
  ],
  tkp: ["pelayanan-publik", "jejaring-kerja", "sosial-budaya", "tik", "profesionalisme", "anti-radikalisme"],
};
const TKP_UNIK = true; // bobot 1-5 harus unik per soal (belum terverifikasi, lihat DECISIONS.md butir 11)
const KUNCI = ["A", "B", "C", "D", "E"];

// Gambar soal (SVG) hanya untuk topik figural. Harus mandiri dan aman ditanam di halaman.
const SVG_MAKS = 6000;
const SVG_TERLARANG = /<\s*(script|style|image|foreignObject|use|iframe|animate|set)\b|<!|\bon[a-z]+\s*=|href\s*=|xlink:|javascript:/i;

const qDir = "content/questions";
const files = process.argv.length > 2
  ? process.argv.slice(2)
  : readdirSync(qDir).filter((f) => f.endsWith(".json")).sort().map((f) => join(qDir, f));
const questions = files.flatMap((f) => {
  try { return JSON.parse(readFileSync(f, "utf8")); }
  catch (e) { console.error(`GAGAL membaca ${f}: ${e.message}`); process.exit(1); }
});

// Muat penghitung
const solvers = {};
const sDir = "scripts/solvers";
if (existsSync(sDir)) {
  for (const f of readdirSync(sDir).filter((f) => f.endsWith(".mjs")).sort()) {
    const mod = await import(pathToFileURL(resolve(sDir, f)).href);
    for (const [id, fn] of Object.entries(mod.solvers ?? {})) {
      if (solvers[id]) throw new Error(`penghitung ${id} terdefinisi dua kali (${f})`);
      solvers[id] = fn;
    }
  }
}

// "Rp5.300.000" -> 5300000, "7,5" -> 7.5, "40%" -> 40, "-3" -> -3
const parseAngka = (t) => {
  const s = t.replace(/[^0-9,\-]/g, "").replace(",", ".");
  return s === "" ? NaN : Number(s);
};

const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const seenIds = new Set();
const seenHash = new Map();
const hasil = {}; // id -> "OK" | "GAGAL"

for (const q of questions) {
  const id = q.id ?? "(tanpa id)";
  const before = errors.length;

  if (seenIds.has(id)) err(id, "id duplikat");
  seenIds.add(id);

  // Identitas
  if (!KOMPONEN.includes(q.component)) { err(id, `component "${q.component}" tidak dikenal`); continue; }
  if (!new RegExp(`^${q.component}-\\d{3}$`).test(id)) err(id, `id harus berpola ${q.component}-NNN`);
  if (!TOPIK[q.component].includes(q.topic)) err(id, `topic "${q.topic}" bukan slug resmi ${q.component}`);

  // Isi
  if (!q.stem?.trim()) err(id, "stem kosong");
  if (!q.explanation?.trim()) err(id, "explanation kosong");
  if (![1, 2, 3].includes(q.difficulty)) err(id, "difficulty harus 1, 2, atau 3");
  if (q.source !== "ai" && q.source !== "manual") err(id, "source harus ai atau manual");
  if (!["draft", "approved", "rejected"].includes(q.status)) err(id, "status tidak valid");
  if (q.source === "ai" && q.status === "approved") err(id, "soal AI tidak boleh langsung approved");
  if (typeof q.createdAt !== "number") err(id, "createdAt harus angka");

  // Opsi
  const opts = Array.isArray(q.options) ? q.options : [];
  if (opts.length !== 5) err(id, "harus 5 opsi");
  else {
    if (opts.map((o) => o.key).join("") !== "ABCDE") err(id, "kunci opsi harus A-E berurutan");
    const texts = opts.map((o) => String(o.text ?? "").trim());
    if (texts.some((t) => !t)) err(id, "ada opsi kosong");
    if (new Set(texts).size !== 5) err(id, "ada opsi dengan teks sama");
  }

  // Gambar (SVG)
  const cekSvg = (s, label) => {
    if (typeof s !== "string" || !/^\s*<svg[\s>]/.test(s)) { err(id, `${label} harus string SVG yang diawali <svg`); return; }
    if (!/viewBox\s*=/.test(s)) err(id, `${label} wajib punya viewBox`);
    if (s.length > SVG_MAKS) err(id, `${label} terlalu besar (${s.length} > ${SVG_MAKS})`);
    if (SVG_TERLARANG.test(s)) err(id, `${label} memuat elemen atau atribut terlarang`);
  };
  if (String(q.topic).startsWith("figural-")) {
    // Ketidaksamaan: hanya kelima opsi yang digambar, jadi gambar soal tidak wajib.
    if (q.stemSvg === undefined && q.topic !== "figural-ketidaksamaan") err(id, "soal figural wajib punya stemSvg");
    if (opts.length === 5 && opts.some((o) => o.svg === undefined)) err(id, "soal figural wajib punya svg di kelima opsi");
  } else if (q.stemSvg !== undefined || opts.some((o) => o.svg !== undefined)) {
    err(id, "gambar SVG hanya untuk topik figural");
  }
  if (q.stemSvg !== undefined) cekSvg(q.stemSvg, "stemSvg");
  for (const o of opts) if (o.svg !== undefined) cekSvg(o.svg, `svg opsi ${o.key}`);

  // Duplikat stem
  // Pada soal figural isi soal ada di gambar, jadi kalimat pertanyaan yang sama bukan tanda duplikat.
  // Hash mencakup stemSvg dan svg semua opsi.
  const kunciDuplikat = (q.stem ?? "").toLowerCase().replace(/\s+/g, " ").trim()
    + (String(q.topic).startsWith("figural-") ? "|" + (q.stemSvg ?? "") + "|" + opts.map((o) => o.svg ?? "").join("|") : "");
  const hash = createHash("sha1").update(kunciDuplikat).digest("hex");
  if (seenHash.has(hash)) err(id, `soal duplikat dengan ${seenHash.get(hash)}`);
  seenHash.set(hash, id);

  // Aturan per komponen
  if (q.component === "tkp") {
    if ("correct" in q) err(id, "TKP tidak boleh punya correct");
    const w = opts.map((o) => o.weight);
    if (w.some((x) => !Number.isInteger(x) || x < 1 || x > 5)) err(id, "weight harus bilangan bulat 1-5 di tiap opsi");
    else if (TKP_UNIK && new Set(w).size !== 5) err(id, "bobot TKP harus unik 1-5 per soal");
  } else {
    if (!KUNCI.includes(q.correct)) err(id, "correct tidak valid");
    if (opts.some((o) => "weight" in o)) err(id, `${q.component.toUpperCase()} tidak boleh punya weight`);
  }

  if (q.component === "twk") {
    if (typeof q.reference !== "string" || !q.reference.trim()) err(id, "TWK wajib punya reference");
    if (typeof q.referenceChecked !== "boolean") err(id, "TWK wajib punya referenceChecked (true/false)");
  }

  // Kunci jawaban: wajib untuk TIU, dilewati untuk TWK dan TKP
  if (q.component === "tiu" && opts.length === 5 && KUNCI.includes(q.correct)) {
    const solve = solvers[id];
    if (!solve) err(id, "tidak ada penghitung independen");
    else {
      let expected;
      try { expected = solve(); } catch (e) { err(id, "penghitung gagal: " + e.message); expected = undefined; }
      if (expected !== undefined) {
        const cocok = typeof expected === "string"
          ? opts.filter((o) => String(o.text).trim() === expected.trim())
          : opts.filter((o) => Math.abs(parseAngka(String(o.text)) - expected) < 1e-9);
        if (cocok.length !== 1) err(id, `hasil hitung ${JSON.stringify(expected)} cocok dengan ${cocok.length} opsi (harus tepat 1)`);
        else if (cocok[0].key !== q.correct) err(id, `kunci ${q.correct} salah, hasil hitung ${JSON.stringify(expected)} = opsi ${cocok[0].key}`);
      }
    }
  }

  hasil[id] = errors.length > before ? "GAGAL" : "OK";
}

// Penghitung yatim (soal tidak ada). Hanya dicek bila seluruh bank diperiksa, bukan satu berkas.
if (process.argv.length <= 2) {
  for (const sid of Object.keys(solvers)) if (!seenIds.has(sid)) err(sid, "penghitung tanpa soal");
}

// Ringkasan
const per = (fn) => questions.reduce((a, q) => { const k = fn(q); a[k] = (a[k] ?? 0) + 1; return a; }, {});
console.log(`Soal: ${questions.length}  (OK ${Object.values(hasil).filter((v) => v === "OK").length}, GAGAL ${Object.values(hasil).filter((v) => v === "GAGAL").length})`);
console.log("Per komponen :", JSON.stringify(per((q) => q.component)));
console.log("Per topik    :", JSON.stringify(per((q) => q.topic)));
console.log("Per kesulitan:", JSON.stringify(per((q) => q.difficulty)));
for (const c of ["twk", "tiu"]) {
  const qs = questions.filter((q) => q.component === c && q.correct);
  if (qs.length) console.log(`Sebaran kunci ${c.toUpperCase()}:`, JSON.stringify(qs.reduce((a, q) => { a[q.correct] = (a[q.correct] ?? 0) + 1; return a; }, {})));
}
const tkp = questions.filter((q) => q.component === "tkp" && Array.isArray(q.options));
if (tkp.length) {
  const pos = tkp.reduce((a, q) => { const o = q.options.find((x) => x.weight === 5); if (o) a[o.key] = (a[o.key] ?? 0) + 1; return a; }, {});
  console.log("Posisi opsi bobot 5 TKP:", JSON.stringify(pos));
}
// Bias panjang TKP: bila opsi berbobot 5 hampir selalu yang terpanjang, jawaban bisa ditebak dari panjang kalimat.
const tkpValid = tkp.filter((q) => q.options.length === 5 && q.options.every((o) => Number.isInteger(o.weight)));
if (tkpValid.length >= 5) {

  // Sebaran peringkat panjang opsi bobot 5 (1 = terpendek ... 5 = terpanjang). Acak murni: 20% per peringkat.
  // Hanya peringatan: memangkas opsi terpanjang cenderung memindahkan bias ke peringkat 4 atau 1.
  const peringkat = [0, 0, 0, 0, 0];
  for (const q of tkpValid) {
    const L = q.options.map((o) => o.text.length);
    const l5 = q.options.find((o) => o.weight === 5).text.length;
    const bawah = L.filter((x) => x < l5).length, sama = L.filter((x) => x === l5).length;
    peringkat[Math.min(4, Math.round(bawah + (sama - 1) / 2))]++;
  }
  console.log(`TKP peringkat panjang bobot 5 (terpendek..terpanjang): ${peringkat.join("/")}  (acak murni sekitar 20% per peringkat)`);
  const dominan = Math.max(...peringkat) / tkpValid.length;
  if (dominan > 0.4) console.log(`PERINGATAN: satu peringkat panjang memuat ${Math.round(dominan * 100)}% opsi bobot 5. Peserta bisa menebak dari urutan panjang opsi.`);
  const terpanjang = tkpValid.filter((q) => {
    const L = q.options.map((o) => o.text.length);
    return q.options.find((o) => o.weight === 5).text.length === Math.max(...L);
  }).length;
  const rasio = terpanjang / tkpValid.length;
  console.log(`TKP bobot 5 terpanjang: ${terpanjang} dari ${tkpValid.length} (${Math.round(rasio * 100)}%)`);
  if (rasio > 0.35) err("tkp", `bias panjang: opsi bobot 5 terpanjang di ${Math.round(rasio * 100)}% soal (maks 35%)`);
}

const twk = questions.filter((q) => q.component === "twk");
if (twk.length) console.log(`TWK referensi terverifikasi: ${twk.filter((q) => q.referenceChecked === true).length} dari ${twk.length}`);
for (const [c, ts] of Object.entries(TOPIK)) {
  const kosong = ts.filter((t) => !questions.some((q) => q.component === c && q.topic === t));
  if (kosong.length) console.log(`Belum ada soal (${c}): ${kosong.join(", ")}`);
}

if (errors.length) {
  console.error("\nGAGAL:\n" + errors.map((e) => " - " + e).join("\n"));
  process.exit(1);
}
console.log(`\nSemua ${questions.length} soal lolos.`);
