# Arsitektur

Seluruh sistem berjalan di ekosistem Cloudflare. Akses dikunci dengan Cloudflare Access, jadi aplikasi tidak punya kode login sendiri.

## Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | Vite + React + TypeScript (SPA) | Ujian murni interaktif, tidak butuh SSR |
| Routing | React Router (atau TanStack Router) | Halaman: beranda, simulasi, latihan, riwayat, bank soal |
| API | Hono di Cloudflare Workers | Ringan, tipe end-to-end lewat `hono/client` |
| Hosting | Satu Worker dengan static assets (Vite plugin Cloudflare) | Frontend dan API satu deployment, satu domain. Cloudflare Pages tetap bisa, tetapi Workers dengan static assets adalah arah yang disarankan Cloudflare untuk proyek baru. **Cek dokumentasi terbaru sebelum memilih** |
| Database | Cloudflare D1 (SQLite) | Data relasional: soal, percobaan, jawaban |
| ORM/query | Drizzle ORM (atau SQL mentah + migrasi Wrangler) | Tipe aman, migrasi terversi |
| Validasi | Zod + `@hono/zod-validator` | Satu skema dipakai klien, server, dan skrip impor |
| Autentikasi | Cloudflare Access (Zero Trust) | Email One-time PIN atau Google, tanpa kode login. Gratis hingga 50 pengguna |
| Aset gambar | Inline SVG di soal (TIU figural). R2 hanya bila nanti perlu | Sederhana, tanpa hak cipta |
| UI | Tailwind CSS | Cepat membuat layout CAT |
| Grafik | Recharts | Tren skor dan garis ambang batas |
| Uji | Vitest (domain), Playwright (alur ujian) | Scoring harus teruji |

Tidak dipakai di MVP: KV, Durable Objects, Queues, Workers AI. Soal AI dibuat di luar aplikasi dan diimpor (lihat `QUESTION-BANK.md`).

## Keamanan dengan Cloudflare Access

1. Buat aplikasi Access (self-hosted) untuk domain situs, dengan kebijakan *Allow* hanya untuk email pemilik.
2. Bila memakai `*.workers.dev` atau `*.pages.dev`, aktifkan Access juga di URL tersebut (termasuk preview), atau matikan akses publiknya. Kalau tidak, situs tetap terbuka lewat URL bawaan.
3. **Pertahanan berlapis di Worker:** middleware Hono memeriksa header `Cf-Access-Jwt-Assertion` (verifikasi tanda tangan JWT terhadap JWKS tim Access, cek `aud`). Tanpa ini, request yang melewati Access akan dipercaya begitu saja.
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

```ts
type Component = "TWK" | "TIU" | "TKP";

interface ExamProfile {
  id: string;                       // "bpk-cpns-2026-umum"
  label: string;
  durationMinutes: number;          // 100 (belum terverifikasi)
  composition: Record<Component, number>;   // {TWK:30, TIU:35, TKP:45}
  pointsPerCorrect: { TWK: number; TIU: number };  // 5
  tkpWeightRange: [number, number]; // [1, 5]
  thresholds: Record<Component, number>;    // {TWK:65, TIU:80, TKP:166}
  cumulativeThreshold: number;      // 311
  topics: Record<Component, string[]>;      // daftar topik yang diizinkan
  verified: { thresholds: boolean; format: boolean };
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
  perComponent: Record<Component, { score: number; max: number; passed: boolean }>;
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

```
TWK/TIU : skor = jumlah_benar * 5
TKP     : skor = jumlah bobot opsi terpilih (1-5), kosong = 0
passed  : skor_komponen >= ambang_komponen  (ketiganya)
          DAN total >= nilai kumulatif (311 untuk kebutuhan umum)
```

Catatan: ambang batas kumulatif 311 sama dengan 65+80+166, sehingga syarat total otomatis terpenuhi bila ketiga komponen lulus. Syarat total tetap disimpan di profil karena kebutuhan khusus memakai angka kumulatif yang tidak sama dengan jumlah ambang komponennya (lihat `RESEARCH.md`).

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

- `wrangler.jsonc` mengikat D1 dan static assets. Variabel Access disimpan sebagai secret.
- Migrasi: `wrangler d1 migrations apply`. Seed soal: skrip `seed-questions.ts` setelah validasi lolos.
- Pengembangan lokal memakai D1 lokal bawaan Wrangler, tanpa menyentuh data produksi.
- Cadangan: D1 punya Time Travel, dan skrip ekspor `wrangler d1 export` dijadwalkan manual. Berkas soal sudah aman di git.
