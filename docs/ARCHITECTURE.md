# Arsitektur

Seluruh sistem berjalan di ekosistem Cloudflare. Akses dikunci dengan Cloudflare Access, jadi aplikasi tidak punya kode login sendiri.

> Keputusan dan alasannya ada di `DECISIONS.md`. Jika dokumen ini bertentangan dengannya, `DECISIONS.md` yang benar.

## Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | Vite + React + TypeScript (SPA) | Ujian murni interaktif, tidak butuh SSR |
| Routing | React Router | Halaman: beranda, simulasi, latihan, riwayat, bank soal |
| Data klien | TanStack Query; Zustand hanya untuk state sesi ujian | Cache dan sinkron API; state ujian yang cepat |
| Animasi | `motion` (`motion/react`) dengan `LazyMotion` dan `m`; CSS transition untuk status kecil | Lihat aturan animasi di `DECISIONS.md` butir 23 |
| API | Hono di Cloudflare Workers | Ringan, tipe end-to-end lewat `hono/client` |
| Hosting | Satu Worker dengan static assets (`@cloudflare/vite-plugin`) | Frontend dan API satu deployment. Cloudflare menyarankan Workers untuk proyek baru |
| Database | Cloudflare D1 (SQLite) | Data relasional: soal, percobaan, jawaban |
| ORM/query | Drizzle ORM, migrasi lewat `wrangler d1 migrations`. Fallback: SQL tulisan tangan | Tipe aman. Lihat `DECISIONS.md` butir 17 |
| Paket | pnpm | Dipakai juga oleh Workers Builds |
| Validasi | Zod + `@hono/zod-validator` | Satu skema dipakai klien, server, dan skrip impor |
| Autentikasi | Cloudflare Access (Zero Trust) | Email One-time PIN atau Google, tanpa kode login. Gratis hingga 50 pengguna |
| Aset gambar | Inline SVG di soal (TIU figural). R2 hanya bila nanti perlu | Sederhana, tanpa hak cipta |
| UI | Tailwind CSS | Cepat membuat layout CAT |
| Grafik | Recharts | Tren skor dan garis ambang batas |
| Uji | Vitest (domain), Playwright (alur ujian) | Scoring harus teruji |

Tidak dipakai di MVP: KV, Durable Objects, Queues, Workers AI. Soal AI dibuat di luar aplikasi dan diimpor (lihat `QUESTION-BANK.md`).

## Keamanan dengan Cloudflare Access

1. Buat aplikasi Access (self-hosted) untuk domain situs, dengan kebijakan *Allow* dan **Include "Emails"** berisi email pemilik. Jangan memakai Include "Login Methods": dengan One-time PIN itu membuka akses ke siapa pun yang bisa menerima email.
2. Matikan URL publik bawaan: `"workers_dev": false` dan `"preview_urls": false`. Preview (Version URLs) bersifat publik secara default dan memakai sumber daya produksi.
3. **Pertahanan berlapis di Worker:** middleware Hono memeriksa header `Cf-Access-Jwt-Assertion` dengan pustaka `jose` (`createRemoteJWKSet` dan `jwtVerify`): cek tanda tangan terhadap JWKS `https://<team>.cloudflareaccess.com/cdn-cgi/access/certs`, serta `iss`, `aud`, dan `exp`. JWKS di-cache karena batas CPU paket gratis hanya 10 ms per permintaan. Kunci dirotasi sekitar 6 minggu sekali, jadi jangan menanam kunci.
4. Simpan `ACCESS_TEAM_DOMAIN` dan `ACCESS_AUD` sebagai variabel/secret Worker. Jangan ditulis di kode.
5. Aplikasi satu pengguna, jadi tidak ada tabel pengguna. Email dari JWT cukup dicatat sebagai `owner` bila nanti diperlukan.

## Prinsip desain

1. **Domain terpisah dari UI dan server.** Scoring, pemilihan soal, dan aturan ambang batas berupa fungsi murni di `src/shared/domain`, dipakai klien dan Worker, tanpa import React atau Hono.
2. **Konfigurasi, bukan konstanta.** Komposisi soal, ambang batas, dan daftar topik dibaca dari profil ujian.
3. **Server memegang waktu.** `endsAt` ditetapkan dan disimpan server saat ujian dimulai. Klien menghitung sisa waktu dari `endsAt` dikoreksi selisih jam server (`serverNow - clientNow`, dibaca saat memuat percobaan). Server menolak jawaban setelah `endsAt` (toleransi beberapa detik).
4. **Simpan tiap perubahan, tahan koneksi buruk.** Jawaban ditulis ke `localStorage` seketika, lalu disinkronkan ke D1 dengan debounce dan antrean ulang bila gagal. Satu request gagal tidak boleh menghentikan ujian.
5. **Soal dikelola sebagai berkas di git.** Berkas JSON di `content/questions/` adalah sumber utama, divalidasi oleh skrip, lalu di-seed ke D1. Riwayat review ada di git.
6. **Skor dihitung di server saat selesai** memakai fungsi domain yang sama dengan klien, lalu hasilnya disimpan.

## Struktur folder (usulan)

```
skd-project/
├─ docs/
├─ content/
│  ├─ profiles/                  # bpk-cpns-2026-umum.json, dst.
│  └─ questions/                 # twk-*.json, tiu-*.json, tkp-*.json
├─ migrations/                   # migrasi D1
├─ scripts/
│  ├─ validate-questions.ts      # skema, duplikat, komposisi, kunci
│  └─ seed-questions.ts          # berkas JSON -> D1
├─ src/
│  ├─ client/                    # Vite + React
│  │  ├─ pages/                  # beranda, simulasi, latihan, riwayat, bank-soal
│  │  ├─ components/             # panel nomor, kartu soal, timer
│  │  └─ lib/                    # klien API (hono/client), antrean sinkron
│  ├─ worker/                    # Hono
│  │  ├─ index.ts
│  │  ├─ routes/                 # attempts, questions, history
│  │  ├─ middleware/access.ts    # verifikasi JWT Cloudflare Access
│  │  └─ db/                     # skema Drizzle dan repository
│  └─ shared/
│     └─ domain/                 # question, exam-profile, scoring, selection, timer
├─ tests/
├─ wrangler.jsonc
├─ vite.config.ts
└─ README.md
```

## Model data

Komponen bersifat **generik**: tidak ada tipe `"TWK" | "TIU" | "TKP"` di kode. Daftar komponen datang dari profil, sehingga SKB bisa ditambahkan sebagai profil baru tanpa migrasi skema (`DECISIONS.md` butir 5).

```ts
type ComponentId = string;          // "twk", "tiu", "tkp" (nilai dari profil)

type ScoringRule =
  | { kind: "correct-or-zero"; points: number }          // TWK, TIU: benar 5, selain itu 0
  | { kind: "weighted-option"; min: number; max: number } // TKP: bobot 1-5 per opsi, kosong 0

interface ComponentConfig {
  id: ComponentId;
  label: string;
  questionCount: number;            // 30, 35, 45
  scoring: ScoringRule;
  threshold: number;                // 65, 80, 166
  topics: string[];                 // slug resmi, lihat DECISIONS.md bagian D
}

interface ExamProfile {
  id: string;                       // "bpk-cpns-2026-umum"
  label: string;
  durationMinutes: number;          // 100
  components: ComponentConfig[];
  cumulativeThreshold: number;      // 311
  tkpUniqueWeights: boolean;        // true (belum terverifikasi)
  ui: {                             // perilaku layar ujian, semuanya belum terverifikasi
    navigation: "free" | "sequential";
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    flagForReview: boolean;
    confirmFinish: "none" | "single" | "two-step";
    warnAtMinutes: number[];
  };
  formatSource: string;             // "kepmen-321-2024"
  verified2026: boolean;            // false sampai Kepmen 674/2026 terbaca
  sourceNote: string;
}

interface Attempt {
  id: string;
  profileId: string;
  mode: "simulasi" | "latihan";
  status: "in_progress" | "finished";
  startedAt: number;
  endsAt: number;                   // epoch ms, ditetapkan server
  finishedAt?: number;
  questionIds: string[];            // urutan tetap
  result?: ScoreResult;
}

interface AnswerState {
  questionId: string;
  choice?: "A" | "B" | "C" | "D" | "E";
  flagged: boolean;
  timeSpentMs: number;
  updatedAt: number;
}

interface ScoreResult {
  perComponent: Record<ComponentId, { score: number; max: number; passed: boolean }>;
  total: number;
  passedAll: boolean;             // tiap komponen >= ambang DAN total >= kumulatif
}
```

Skema soal ada di `QUESTION-BANK.md`.

### Tabel D1 (garis besar)

| Tabel | Kolom utama |
|---|---|
| `questions` | id, component, topic, stem, options (JSON), correct, explanation, difficulty, source, status, content_hash, reviewed_at, created_at |
| `attempts` | id, profile_id, mode, status, started_at, ends_at, finished_at, question_ids (JSON), result (JSON) |
| `attempt_answers` | attempt_id, question_id, choice, flagged, time_spent_ms, updated_at. Kunci utama (attempt_id, question_id) |

### Endpoint API (garis besar)

| Metode | Rute | Fungsi |
|---|---|---|
| POST | `/api/attempts` | Pilih soal, tetapkan `endsAt`, simpan, kembalikan percobaan beserta `serverNow` |
| GET | `/api/attempts/:id` | Muat percobaan untuk dilanjutkan. Bila `now >= endsAt`, finalisasi otomatis |
| PUT | `/api/attempts/:id/answers` | Upsert jawaban (batch). Ditolak bila lewat `endsAt` |
| POST | `/api/attempts/:id/finish` | Hitung skor dan simpan hasil |
| GET | `/api/attempts` | Riwayat |
| GET | `/api/questions` | Daftar bank soal dengan filter status/komponen/topik |
| PATCH | `/api/questions/:id` | Ubah status review (draft/approved/rejected) |

## Scoring engine

Aturan dibaca dari `ComponentConfig.scoring`, bukan dari nama komponen:

```
correct-or-zero : skor = jumlah_benar * points          (TWK dan TIU: points = 5)
weighted-option : skor = jumlah bobot opsi terpilih     (TKP: 1-5, kosong = 0)
passed          : skor_komponen >= threshold komponen   (semua komponen)
                  DAN total >= cumulativeThreshold      (311 untuk kebutuhan umum)
```

Catatan: ambang kumulatif 311 sama dengan 65+80+166, sehingga syarat total otomatis terpenuhi bila semua komponen lulus. Syarat total tetap disimpan di profil karena kebutuhan khusus memakai kumulatif yang tidak sama dengan jumlah ambang komponen (lihat `RESEARCH.md` bagian 0b).

Aturan uji yang wajib ada:
- Semua kosong = 0.
- Semua benar = TWK 150, TIU 175, TKP 225, total 550.
- Skor tepat di ambang = lulus; satu poin di bawah = tidak lulus.
- Total tinggi tetapi satu komponen di bawah ambang = `passedAll: false`.

## Alur ujian

1. Pilih profil, lalu Worker memilih soal acak per komponen dari soal `approved`.
2. Worker membuat `Attempt` dengan `endsAt = now + durasi`, menyimpannya ke D1, dan mengembalikan `serverNow`.
3. Halaman ujian menampilkan timer, soal aktif, dan panel nomor.
4. Tiap jawaban ditulis ke `localStorage`, lalu disinkronkan ke D1 secara debounce.
5. Selesai manual atau `now >= endsAt` memicu `finish`, skor dihitung dan disimpan.
6. Halaman hasil membaca `Attempt.result`.

Kasus tepi:
- Tab ditutup lalu dibuka kembali saat waktu masih ada: lanjutkan dari D1, gabungkan dengan antrean lokal yang belum terkirim.
- Dibuka kembali setelah waktu habis: finalisasi otomatis dengan jawaban tersimpan.
- Bank soal kurang dari komposisi: tolak mulai dan jelaskan kekurangan per komponen.
- Koneksi putus: ujian tetap jalan dari data lokal, indikator "belum tersinkron" tampil, sinkron ulang saat online.
- Jam perangkat berbeda dari server: dikoreksi lewat selisih `serverNow`.

## Deployment dan lingkungan

- `wrangler.jsonc` mengikat D1 dan static assets. Pengaturan penting: `assets.not_found_handling: "single-page-application"`, `assets.run_worker_first: ["/api/*"]`, `workers_dev: false`, `preview_urls: false`. `name` harus sama dengan nama Worker di dashboard. Variabel Access disimpan sebagai secret.
- Produksi dan staging adalah dua Worker terpisah dengan D1 masing-masing (`DECISIONS.md` butir 20).
- Domain kustom dipasang di dashboard Cloudflare. Domain harus memakai nameserver Cloudflare.
- Migrasi: `wrangler d1 migrations apply`. Seed soal: skrip `seed-questions.ts` setelah validasi lolos.
- Pengembangan lokal memakai D1 lokal bawaan Wrangler, tanpa menyentuh data produksi.
- Cadangan: D1 punya Time Travel, dan skrip ekspor `wrangler d1 export` dijadwalkan manual. Berkas soal sudah aman di git.
