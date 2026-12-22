// Seed bank soal ke D1: content/questions/*.json -> SQL upsert -> wrangler d1 execute.
//
//   node scripts/seed-questions.mjs --local  [--run] [--approve-all-for-dev]
//   node scripts/seed-questions.mjs --remote [--run]
//
// Tanpa --run, skrip hanya menulis .wrangler/seed-questions.sql dan mencetak perintahnya.
// Aturan (DECISIONS.md butir 6): isi soal ada di git, status review ada di D1.
//   - soal baru           -> review_status 'draft'
//   - contentHash berubah -> kembali 'draft', reviewed_at dikosongkan
//   - contentHash sama    -> review_status dan reviewed_at dipertahankan
// --approve-all-for-dev menyetujui semua soal berstatus draft; HANYA untuk D1 lokal.
// Perlu Node >= 22.18 (type stripping) karena contentHash diimpor dari src/shared/domain/schema.ts
// agar hash sama persis dengan yang dipakai Worker.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const die = (msg) => { console.error(msg); process.exit(1); };

const local = flag("--local");
const remote = flag("--remote");
const approveAll = flag("--approve-all-for-dev");
const run = flag("--run");
const dbName = opt("--db", "skd-lab");

if (local === remote) die("Pilih tepat satu dari --local atau --remote.");
if (approveAll && remote) die("--approve-all-for-dev hanya untuk --local. Menyetujui soal di produksi harus lewat review (PATCH /api/questions/:id).");

// 1. Verifikasi dulu. Soal yang gagal verifier tidak boleh masuk D1.
const ver = spawnSync(process.execPath, ["scripts/verify-questions.mjs"], { stdio: "inherit" });
if (ver.status !== 0) die("\nverify-questions gagal. Seed dibatalkan.");

// 2. Baca soal dan hitung contentHash dengan fungsi domain yang sama dengan Worker.
const { contentHash } = await import(pathToFileURL(resolve("src/shared/domain/schema.ts")).href).catch((e) => {
  die(`Gagal memuat contentHash dari src/shared/domain/schema.ts: ${e.message}\nPakai Node >= 22.18.`);
});
const qDir = "content/questions";
const questions = readdirSync(qDir)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .flatMap((f) => JSON.parse(readFileSync(join(qDir, f), "utf8")));
if (questions.length === 0) die("Tidak ada soal di content/questions.");

// 3. Hasilkan SQL.
const lit = (v) => (v == null ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const now = Date.now();
const sql = [`-- dihasilkan scripts/seed-questions.mjs, ${new Date(now).toISOString()}, ${questions.length} soal`];
for (const q of questions) {
  const hash = await contentHash(q);
  sql.push(
    `INSERT INTO questions (id, component, topic, content_hash, data, review_status, reviewed_at) VALUES (` +
      `${lit(q.id)}, ${lit(q.component)}, ${lit(q.topic)}, ${lit(hash)}, ${lit(JSON.stringify(q))}, 'draft', NULL) ` +
      `ON CONFLICT(id) DO UPDATE SET ` +
      // Nilai di sisi kanan SET dievaluasi terhadap baris LAMA, jadi urutan assignment tidak berpengaruh.
      `review_status = CASE WHEN questions.content_hash = excluded.content_hash THEN questions.review_status ELSE 'draft' END, ` +
      `reviewed_at = CASE WHEN questions.content_hash = excluded.content_hash THEN questions.reviewed_at ELSE NULL END, ` +
      `component = excluded.component, topic = excluded.topic, data = excluded.data, content_hash = excluded.content_hash;`,
  );
}
if (approveAll) {
  const ids = questions.map((q) => lit(q.id)).join(", ");
  sql.push(`UPDATE questions SET review_status = 'approved', reviewed_at = ${now} WHERE review_status = 'draft' AND id IN (${ids});`);
}

mkdirSync(".wrangler", { recursive: true });
const file = ".wrangler/seed-questions.sql";
writeFileSync(file, sql.join("\n") + "\n");
console.log(`\n${questions.length} soal -> ${file}${approveAll ? " (+ approve-all-for-dev)" : ""}`);

const cmd = ["wrangler", "d1", "execute", dbName, remote ? "--remote" : "--local", "--file", file];
if (!run) {
  console.log(`Jalankan: pnpm exec ${cmd.join(" ")}`);
  process.exit(0);
}
const r = spawnSync("pnpm", ["exec", ...cmd], { stdio: "inherit", shell: process.platform === "win32" });
process.exit(r.status ?? 1);
