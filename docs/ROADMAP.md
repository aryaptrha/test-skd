# Roadmap, Risiko, dan Pertanyaan Terbuka

## Fase

### Fase 0. Verifikasi dan fondasi
- [x] Ambang batas kebutuhan umum terkunci: 65 / 80 / 166 (kumulatif 311), dari pengumuman BPK 2026 dan Kepmen 321/2024.
- [x] Format SKD terkunci dari Kepmen 321/2024 (TA 2024): 110 soal, 100 menit, skor TWK/TIU 5 dan TKP 1 sampai 5.
- [x] Jabatan terkonfirmasi: Pemeriksa Ahli Pertama. Pendaftaran diperpanjang sampai 27 Desember 2026.
- [x] Profil awal: **BPK CPNS 2026 kebutuhan umum**. Profil kedinasan tidak dibuat.
- [x] Semua keputusan dicatat di `DECISIONS.md`.
- [ ] **(Manual, opsional)** Ambil Kepmen PANRB 674/2026 dari JDIH untuk memastikan format 2026 sama dengan 2024. Tanpa ini profil memakai `verified2026: false`.
- [ ] **(Manual, opsional)** Jalankan simulasi `cat.bkn.go.id/simulasi` dan kirim tangkapan layarnya. Hasilnya hanya mengubah flag `ui` di profil.
- [ ] Buat profil `content/profiles/bpk-cpns-2026-umum.json` dengan `verified2026: false`.
- [x] Petakan topik 20 soal TIU yang ada ke slug resmi (verifier sudah memakai daftar slug).
- [ ] Tambah soal `numerik-perbandingan-kuantitatif` (belum ada satu pun).
- [ ] Tinjau ulang 16 soal yang masuk `numerik-soal-cerita`. Pemetaan itu catch-all dan bisa terlalu banyak.
- [ ] Jangan implementasikan pembanding seri; aturannya tidak ditemukan di sumber.
- [ ] Inisialisasi proyek Vite + React + TypeScript dengan Hono di Workers, D1, dan Cloudflare Access.

### Fase 1. Domain dan data
- [ ] Skema Zod untuk `Question` dan `ExamProfile`.
- [ ] Scoring engine + unit test (kasus di `ARCHITECTURE.md`).
- [ ] Logika pemilihan soal acak.
- [ ] Skema D1 (Drizzle), migrasi, dan repository.
- [ ] Impor JSON + validasi + status review.
- [ ] Set soal awal kecil (±20 per komponen) untuk uji.

### Fase 2. Simulasi CAT (MVP inti)
- [ ] Halaman mulai dan pemilihan profil.
- [ ] Layar ujian: timer, soal, panel nomor, ragu-ragu.
- [ ] Persist dan resume setelah refresh.
- [ ] Auto-finish saat waktu habis.
- [ ] Halaman hasil dengan status per ambang batas.
- [ ] Tes Playwright untuk alur penuh.

### Fase 3. Latihan dan review
- [ ] Mode latihan per komponen dan sub-topik.
- [ ] Umpan balik dan pembahasan.
- [ ] Review jawaban setelah ujian.

### Fase 4. Riwayat dan analitik
- [ ] Daftar percobaan.
- [ ] Grafik tren terhadap ambang batas.
- [ ] Akurasi per sub-topik, waktu per soal.
- [ ] Ekspor/impor cadangan data.

### Fase 5. Penyempurnaan
- [ ] Pintasan keyboard.
- [ ] Mode gelap dan tampilan nyaman di HP untuk latihan dan review.
- [ ] Perbesar bank soal ke target 330+.

## Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Angka regulasi salah atau usang | Hasil latihan menyesatkan | Profil dengan flag `verified` dan `sourceNote`, verifikasi di Fase 0 |
| Kunci jawaban AI salah | Belajar dari informasi keliru | Review wajib, status draft/approved, verifikasi independen |
| Pembobotan TKP subjektif | Skor TKP tidak mencerminkan ujian asli | Review manual, pembahasan per bobot |
| Situs terbuka lewat URL bawaan (`workers.dev`) | Bank soal dan riwayat bisa diakses publik | Access di semua hostname, verifikasi JWT di Worker |
| Koneksi putus saat ujian | Jawaban hilang | Tulis lokal dulu, sinkron dengan antrean ulang |
| Timer drift saat tab di background | Sisa waktu tidak akurat | Pakai `endsAt` absolut |
| Bank soal terlalu kecil | Soal berulang cepat | Target kuantitas bertahap |
| Pelanggaran hak cipta | Masalah hukum jika dibagikan | Tidak menyalin soal pihak lain |

## Pertanyaan terbuka

Semua keputusan terjawab dan dicatat di `DECISIONS.md`. Yang masih terbuka:

1. **Kepmen PANRB 674/2026** belum terbaca. Format 2026 diasumsikan sama dengan 2024 (`verified2026: false`).
2. **Perilaku CAT asli** (navigasi, acak, konfirmasi selesai). Dijadikan flag profil, perlu tangkapan layar simulasi resmi.
3. **Aturan bobot TKP** (boleh sama atau tidak). Default unik 1 sampai 5.
4. **Kapasitas review soal** (target 110 approved sebelum 5 Januari). Lihat `DECISIONS.md` butir 9.
5. **Soal TIU figural:** dibuat paling akhir, SVG buatan sendiri.

## Langkah berikutnya

Ikuti urutan Fase 0 dan Fase 1. Keputusan yang berubah harus dicatat di `DECISIONS.md` lebih dulu.
