# Arsitektur

## Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Pilihan pengguna, routing dan build siap pakai |
| Rendering | Client-side untuk ujian, statis untuk halaman lain | Ujian murni interaktif, tanpa kebutuhan server |
| Penyimpanan | IndexedDB lewat Dexie | Kapasitas besar, bisa query, cocok untuk riwayat |
| State ujian | Zustand (atau reducer) disinkronkan ke IndexedDB | Ringan, mudah di-persist |
| Validasi | Zod | Skema soal dan validasi impor |
| UI | Tailwind CSS | Cepat membuat layout CAT |
| Grafik | Recharts | Tren skor dan garis ambang batas |
| Uji | Vitest (logika), Playwright (alur ujian) | Scoring harus teruji |
| Deploy | Static export atau Vercel | Tanpa backend |

Daftar ini adalah usulan. Boleh diganti tanpa mengubah desain domain.

## Prinsip desain

1. **Domain terpisah dari UI.** Scoring, pemilihan soal, dan aturan ambang batas berupa fungsi murni di `src/domain`, tanpa import React.
2. **Konfigurasi, bukan konstanta.** Komposisi soal dan ambang batas dibaca dari profil ujian.
3. **Timer berbasis `endsAt`.** Sisa waktu = `endsAt - Date.now()`, dihitung ulang tiap tick. Tidak mengurangi counter, sehingga tahan throttling tab dan refresh.
4. **Persist-on-change.** Setiap jawaban ditulis ke IndexedDB. Setelah reload, percobaan berstatus `in_progress` dilanjutkan.
5. **Local-first.** Bank soal dan riwayat tinggal di browser, ada fitur ekspor/impor sebagai cadangan.

## Struktur folder (usulan)

```
skd-project/
├─ docs/
├─ src/
│  ├─ app/
│  │  ├─ page.tsx                  # beranda
│  │  ├─ simulasi/                 # mulai, ujian, hasil
│  │  ├─ latihan/                  # mode per kategori
│  │  ├─ riwayat/                  # daftar dan analitik
│  │  └─ bank-soal/                # impor dan review soal
│  ├─ domain/
│  │  ├─ exam-profile.ts           # komposisi + ambang batas
│  │  ├─ question.ts               # tipe + skema Zod
│  │  ├─ scoring.ts                # hitung skor
│  │  ├─ selection.ts              # pilih soal acak sesuai komposisi
│  │  └─ timer.ts                  # helper sisa waktu
│  ├─ db/                          # Dexie schema dan repository
│  ├─ components/                  # panel nomor, kartu soal, timer
│  └─ data/profiles/               # profil: cpns-2024-umum.json, dst.
├─ tests/
└─ README.md
```

## Model data

```ts
type Component = "TWK" | "TIU" | "TKP";

interface ExamProfile {
  id: string;                       // "cpns-2024-umum"
  label: string;
  durationMinutes: number;          // 100
  composition: Record<Component, number>;   // {TWK:30, TIU:35, TKP:45}
  pointsPerCorrect: { TWK: number; TIU: number };  // 5
  tkpWeightRange: [number, number]; // [1, 5]
  thresholds: Record<Component, number>;    // {TWK:65, TIU:80, TKP:166}
  verified: boolean;                // sumber sudah dicek?
  sourceNote: string;
}

interface Attempt {
  id: string;
  profileId: string;
  mode: "simulasi" | "latihan";
  status: "in_progress" | "finished";
  startedAt: number;
  endsAt: number;                   // epoch ms
  finishedAt?: number;
  questionIds: string[];            // urutan tetap
  answers: Record<string, AnswerState>;
  result?: ScoreResult;
}

interface AnswerState {
  choice?: "A" | "B" | "C" | "D" | "E";
  flagged: boolean;
  timeSpentMs: number;
}

interface ScoreResult {
  perComponent: Record<Component, { score: number; max: number; passed: boolean }>;
  total: number;
  passedAll: boolean;
}
```

Skema soal ada di `QUESTION-BANK.md`.

## Scoring engine

```
TWK/TIU : skor = jumlah_benar * 5
TKP     : skor = jumlah bobot opsi terpilih (1-5), kosong = 0
passed  : skor_komponen >= ambang_komponen  (untuk ketiga komponen)
```

Aturan uji yang wajib ada:
- Semua kosong = 0.
- Semua benar = 150 / 175, TKP semua bobot 5 = 225, total 550.
- Skor tepat di ambang = lulus; satu poin di bawah = tidak lulus.
- Total tinggi tetapi satu komponen di bawah ambang = `passedAll: false`.

## Alur ujian

1. Pilih profil, lalu `selection.ts` memilih soal acak per komponen dari soal `approved`.
2. Buat `Attempt` dengan `endsAt = now + durasi`, simpan ke IndexedDB.
3. Halaman ujian menampilkan timer, soal aktif, dan panel nomor.
4. Tiap jawaban memicu update state dan persist.
5. Selesai manual atau `Date.now() >= endsAt` memicu `finish()`, lalu skor dihitung dan disimpan.
6. Halaman hasil membaca `Attempt.result`.

Kasus tepi:
- Tab ditutup lalu dibuka kembali saat waktu masih ada: lanjutkan.
- Dibuka kembali setelah waktu habis: otomatis finalisasi dengan jawaban tersimpan.
- Bank soal kurang dari komposisi: tolak mulai dan jelaskan kekurangan per komponen.
- Jam sistem diubah pengguna: diterima sebagai risiko (personal).

## Cadangan data

Karena data hanya di browser, sediakan ekspor/impor satu file JSON (bank soal + riwayat). Membersihkan data situs akan menghapus semuanya, jadi ingatkan pengguna untuk ekspor berkala.
