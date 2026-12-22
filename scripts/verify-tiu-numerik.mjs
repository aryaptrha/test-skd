// Verifikasi independen soal TIU numerik.
// Setiap jawaban dihitung ulang dengan metode yang BERBEDA dari pembahasan
// (brute force, simulasi, atau aritmetika bilangan bulat), lalu dibandingkan
// dengan opsi yang ditandai benar.
// Jalankan: node scripts/verify-tiu-numerik.mjs [berkas.json ...]
// Tanpa argumen: semua content/questions/tiu-numerik-*.json.
// Penghitung tambahan dimuat dari scripts/solvers/*.mjs (export const solvers = {...}).
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Slug resmi TIU numerik (Kepmen PANRB 321/2024, Diktum KEDUA b.2). Akan pindah ke profil ujian.
const TOPIK_NUMERIK = new Set([
  "numerik-berhitung",
  "numerik-deret-angka",
  "numerik-perbandingan-kuantitatif",
  "numerik-soal-cerita",
]);

const qDir = "content/questions";
const files = process.argv.length > 2
  ? process.argv.slice(2)
  : readdirSync(qDir).filter((f) => /^tiu-numerik-.*\.json$/.test(f)).sort().map((f) => join(qDir, f));
const questions = files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")));

// Penghitung independen. Mengembalikan angka yang HARUS sama dengan teks opsi benar.
const inlineSolvers = {
  "tiu-001": () => {
    // Bangkitkan deret dengan aturan a' = 2a + 1 dan cek cocok dengan 5 suku yang diberikan.
    const seq = [3];
    while (seq.length < 6) seq.push(seq[seq.length - 1] * 2 + 1);
    const given = [3, 7, 15, 31, 63];
    if (given.some((v, i) => v !== seq[i])) throw new Error("aturan deret tidak cocok dengan suku yang diberikan");
    // Aturan alternatif 2^(n+1) - 1 harus memberi hasil yang sama.
    if (2 ** 7 - 1 !== seq[5]) throw new Error("aturan alternatif berbeda hasil");
    return seq[5];
  },
  "tiu-002": () => (800000 * 75 * 90) / (100 * 100), // aritmetika bilangan bulat
  "tiu-003": () => {
    const jarak = 240;
    const waktu = jarak / 60 + jarak / 40;
    return (2 * jarak) / waktu;
  },
  "tiu-004": () => {
    // Brute force: umur anak 1..100 sehingga rasio 5:2 dan selisih 27.
    const hasil = [];
    for (let anak = 1; anak <= 100; anak++) {
      if ((anak * 5) % 2 !== 0) continue;
      const ayah = (anak * 5) / 2;
      if (ayah - anak === 27) hasil.push(ayah);
    }
    if (hasil.length !== 1) throw new Error("solusi tidak tunggal: " + hasil);
    return hasil[0];
  },
  "tiu-005": () => {
    // Satuan: total pekerjaan = 30 unit. Andi 3 unit/hari, Budi 2 unit/hari.
    const total = 30;
    const sisa = total - 3 * (3 + 2);
    return sisa / 2;
  },
  "tiu-006": () => {
    // Simulasi tiap detik 1..900.
    let n = 0;
    for (let t = 1; t <= 900; t++) if (t % 12 === 0 && t % 18 === 0 && t % 30 === 0) n++;
    return n;
  },
  "tiu-007": () => {
    // Brute force kelipatan 500 sampai 20.000 untuk pensil dan buku.
    const hasil = [];
    for (let p = 500; p <= 20000; p += 500)
      for (let b = 500; b <= 20000; b += 500)
        if (3 * p + 2 * b === 19000 && 2 * p + 3 * b === 21000) hasil.push(p + b);
    if (hasil.length !== 1) throw new Error("solusi tidak tunggal: " + hasil);
    return hasil[0];
  },
  "tiu-008": () => {
    let s = 0;
    for (let i = 0; i < 20; i++) s += 5 + 4 * i; // jumlahkan suku demi suku
    return s;
  },
  "tiu-009": () => 5000000 + (5000000 * 8 * 9) / (100 * 12), // bilangan bulat, bulan langsung
  "tiu-010": () => ((40 * 25) / 100 + 10) / (40 + 10) * 100,
};

const solvers = { ...inlineSolvers };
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

// "Rp5.300.000" -> 5300000, "7,5" -> 7.5, "40%" -> 40
const parse = (t) => Number(t.replace(/[^0-9,]/g, "").replace(",", "."));

const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const seenIds = new Set();
const seenHash = new Map();

for (const q of questions) {
  const id = q.id ?? "(tanpa id)";
  // Skema dasar (aturan di QUESTION-BANK.md; Zod menyusul saat proyek diinisialisasi)
  if (seenIds.has(id)) err(id, "id duplikat");
  seenIds.add(id);
  if (q.component !== "TIU") err(id, "component harus TIU");
  if (!TOPIK_NUMERIK.has(q.topic)) err(id, `topic "${q.topic}" bukan slug resmi TIU numerik`);
  if (!q.stem?.trim()) err(id, "stem kosong");
  if (!q.explanation?.trim()) err(id, "explanation kosong");
  if (!Array.isArray(q.options) || q.options.length !== 5) err(id, "harus 5 opsi");
  else {
    if (q.options.map((o) => o.key).join("") !== "ABCDE") err(id, "kunci opsi harus A-E berurutan");
    if (q.options.some((o) => "weight" in o)) err(id, "TIU tidak boleh punya weight");
    const texts = q.options.map((o) => o.text.trim());
    if (new Set(texts).size !== 5) err(id, "ada opsi dengan teks sama");
  }
  if (!"ABCDE".includes(q.correct ?? "?")) err(id, "correct tidak valid");
  if (q.source === "ai" && q.status === "approved") err(id, "soal AI tidak boleh langsung approved");

  const hash = createHash("sha1").update(q.stem.toLowerCase().replace(/\s+/g, " ").trim()).digest("hex");
  if (seenHash.has(hash)) err(id, `stem duplikat dengan ${seenHash.get(hash)}`);
  seenHash.set(hash, id);

  // Verifikasi jawaban
  const solve = solvers[id];
  if (!solve) { err(id, "tidak ada penghitung independen"); continue; }
  let expected;
  try { expected = solve(); } catch (e) { err(id, "penghitung gagal: " + e.message); continue; }
  const matches = q.options.filter((o) => Math.abs(parse(o.text) - expected) < 1e-9);
  if (matches.length !== 1) err(id, `hasil hitung ${expected} cocok dengan ${matches.length} opsi (harus tepat 1)`);
  else if (matches[0].key !== q.correct) err(id, `kunci ${q.correct} salah, hasil hitung ${expected} = opsi ${matches[0].key}`);
  console.log(`${errors.some((e) => e.startsWith(id + ":")) ? "GAGAL" : "OK   "} ${id}  hitung=${expected}  kunci=${q.correct}`);
}

const dist = {};
for (const q of questions) dist[q.correct] = (dist[q.correct] ?? 0) + 1;
console.log("\nSebaran kunci:", JSON.stringify(dist));
const topics = {};
for (const q of questions) topics[q.topic] = (topics[q.topic] ?? 0) + 1;
console.log("Sebaran topik:", JSON.stringify(topics));
for (const slug of TOPIK_NUMERIK) if (!topics[slug]) console.log(`Catatan: belum ada soal untuk ${slug}`);
if (errors.length) {
  console.error("\nGAGAL:\n" + errors.map((e) => " - " + e).join("\n"));
  process.exit(1);
}
console.log(`\nSemua ${questions.length} soal lolos.`);
