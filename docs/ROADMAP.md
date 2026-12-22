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
- [x] Buat profil `content/profiles/bpk-cpns-2026-umum.json` dengan `verified2026: false`. Daftar slug topik dan flag `tkpUniqueWeights` sudah dipindah dari verifier ke profil.
- [x] Petakan topik 20 soal TIU yang ada ke slug resmi (verifier sudah memakai daftar slug).
- [x] Tambah soal `numerik-perbandingan-kuantitatif` (3 soal: tiu-028 sampai 030).
- [ ] Tinjau ulang 16 soal yang masuk `numerik-soal-cerita`. Pemetaan itu catch-all dan bisa terlalu banyak.
- [ ] Jangan implementasikan pembanding seri; aturannya tidak ditemukan di sumber.
- [x] Inisialisasi proyek Vite + React + TypeScript dengan Hono di Workers dan D1 (lokal). **Belum:** buat D1 sungguhan (`database_id` masih placeholder), aplikasi Access, dan secret `ACCESS_TEAM_DOMAIN` dan `ACCESS_AUD`.
- [x] Buat `package.json` dengan skrip `verify:questions` dan `test` (build command di `DECISIONS.md` butir 19 memakainya).

### Bank soal (berjalan paralel dengan fase aplikasi)

Status per 22 Desember: **155 soal ditulis** (TWK 45, TIU 50, TKP 60), semuanya `draft`, 0 `approved`. Verifier lolos untuk semuanya. Cadangan 10 sampai 15 soal per komponen sudah tercapai secara kuantitas, tetapi belum direview.

- [x] Tulis 110 soal sesuai komposisi satu simulasi.
- [x] Pastikan semua topik resmi Kepmen 321/2024 punya soal (termasuk tiga topik figural).
- [x] Verifier mengecek skema, slug topik, duplikat, bobot TKP unik, `reference` TWK, kunci TIU lewat penghitung independen, SVG, dan bias panjang opsi TKP.
- [ ] **Review 110 soal oleh pemilik. Ini hambatan utama jadwal.** Sekitar 10 soal per hari sampai 5 Januari. Urutan prioritas:
  1. 9 TWK ber-`referenceChecked: false`: twk-007, 008, 011, 012, 015, 017, 022, 023, 030.
  2. TKP yang pembeda bobot 4 dan 3-nya ditandai subjektif oleh penulisnya: tkp-006, 008, 009, 010, 012, 016, 018, 021, 022, 024, 025, 029, 030, 031, 041, 043, 044. Tanda ini dari laporan subagent, bukan hasil pengukuran.
  3. tiu-021 sampai 025 (verbal): kunci hanya diverifikasi penghitung, bukan pembaca kedua.
  4. Sisanya.
- [ ] Kerjakan beberapa soal TIU tingkat 3 tanpa kalkulator dengan stopwatch (mis. tiu-013, 016, 019) untuk menguji apakah realistis di sekitar 1 menit per soal. Perkiraan 1 sampai 2 menit dari subagent belum diuji manusia.
- [ ] **Tambah cadangan 10 sampai 15 soal per komponen.** 110 soal sama dengan satu simulasi: satu soal ditolak berarti simulasi tidak bisa dimulai, dan pemilihan "belum pernah keluar" tidak berfungsi.
- [ ] Tambah soal TIU verbal dan figural. Sebaran sekarang: numerik 23, verbal 7, figural 5.
- [ ] Setelah review: cocokkan ulang soal TKP yang direvisi (panjang opsi) dengan `explanation`-nya. Revisi mengubah teks opsi tanpa pemeriksa kedua.
- [ ] Target 330 soal `approved` sebelum 25 Januari (tiga simulasi tanpa ulang).

### Fase 1. Domain dan data
- [x] Skema Zod untuk `Question` dan `ExamProfile`. Sertakan `reference`, `referenceChecked`, `stemSvg`, dan `options[].svg`.
- [x] Scoring engine + unit test (kasus di `ARCHITECTURE.md`).
- [x] Logika pemilihan soal (belum pernah keluar dulu, sebar topik proporsional).
- [x] Skema D1 (Drizzle), migrasi, dan repository. Uji hari pertama: `drizzle-kit generate` harus menghasilkan SQL yang bisa dijalankan `wrangler d1 migrations apply` (`DECISIONS.md` butir 17).
- [x] Skrip seed: berkas `content/questions/*.json` ke D1 dengan `contentHash`, hanya bila verifier lolos.
- [x] Penanaman SVG yang aman: `<img>` dengan data URI atau sanitasi. Bukan `innerHTML` mentah.
- [x] Set soal awal untuk uji. Sudah tersedia 110 soal (lihat Bank soal).

### Fase 2. Simulasi CAT (MVP inti)
- [x] Halaman mulai dan pemilihan profil.
- [x] Layar ujian: timer, soal, panel nomor, ragu-ragu.
- [x] Persist dan resume setelah refresh. Diuji di browser terhadap Worker lokal: 6 jawaban bertahan setelah refresh dan cocok dengan yang tersimpan di D1.
- [x] Auto-finish saat waktu habis (klien dan finalisasi server).
- [x] Halaman hasil dengan status per ambang batas. Skor 10 dari 6 jawaban cocok dengan hitungan manual dari berkas soal.
- [ ] Tes Playwright untuk alur penuh. Alur sudah diuji manual lewat skrip sekali pakai, tetapi belum ada tes yang disimpan di repo.

### Fase 3. Latihan dan review
- [x] Mode latihan per komponen dan sub-topik.
- [x] Umpan balik dan pembahasan (`POST /api/attempts/:id/reveal`, hanya mode latihan).
- [x] Review jawaban setelah ujian.

### Fase 4. Riwayat dan analitik
- [x] Daftar percobaan.
- [x] Grafik tren terhadap ambang batas.
- [ ] Akurasi per sub-topik, waktu per soal.
- [ ] Ekspor/impor cadangan data.

### Fase 5. Penyempurnaan
- [ ] Pintasan keyboard.
- [ ] Mode gelap dan tampilan nyaman di HP untuk latihan dan review. Gambar figural memakai `currentColor`, jadi periksa keterbacaannya di tema gelap.
- [ ] Perbesar bank soal ke target 330+ (lihat Bank soal).

## Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Angka regulasi salah atau usang | Hasil latihan menyesatkan | Profil dengan flag `verified` dan `sourceNote`, verifikasi di Fase 0 |
| Kunci jawaban AI salah | Belajar dari informasi keliru | Review wajib, status draft/approved, penghitung independen. Penghitung hanya membuktikan hitungan, bukan kejelasan soal |
| Pembobotan TKP subjektif | Skor TKP tidak mencerminkan ujian asli | Review manual, pembahasan per bobot, kriteria pembeda bobot 4 dan 3 di `explanation` |
| Soal TKP bisa ditebak dari panjang opsi | Latihan TKP tidak valid | Verifier menolak bila bobot 5 terpanjang di lebih dari 35% soal. Batch pertama melanggar (44 dari 45) dan sudah direvisi |
| Revisi panjang opsi TKP tanpa pemeriksa kedua | Teks opsi dan `explanation` bisa tidak cocok. Satu penggantian di tkp-036 gagal | Cocokkan ulang saat review |
| Kutipan TWK keliru atau usang | Belajar fakta salah | `referenceChecked`, kutipan dicocokkan dengan teks sumber. 9 soal belum berbasis pasal |
| Tidak ada cadangan soal | Satu soal ditolak berarti simulasi tidak bisa dimulai | Tambah 10 sampai 15 soal per komponen |
| Review lambat | Simulasi pertama mundur dari 5 Januari | Mulai review sekarang, prioritaskan sesuai urutan |
| SVG berbahaya jika ditanam mentah | Skrip tersisip lewat berkas soal | Verifier menolak elemen berbahaya, dan aplikasi menanam lewat `<img>` atau sanitasi |
| Soal tingkat 3 terlalu berat untuk format 110 soal dalam 100 menit | Latihan tidak mencerminkan ujian asli | Ukur waktu dengan stopwatch. Perkiraan 1 sampai 2 menit per soal dari subagent belum diuji manusia |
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
4. **Kapasitas review soal.** 110 soal sudah ditulis, 0 yang `approved`. Lihat `DECISIONS.md` butir 9 dan bagian F.
5. **Tidak ada cadangan soal.** Lihat Bank soal dan `DECISIONS.md` bagian F butir 7.

## Langkah berikutnya

1. Mulai review soal sesuai urutan prioritas di Bank soal. Ini tidak bergantung pada kode, jadi bisa jalan sambil aplikasi dibangun.
2. Inisialisasi proyek (Fase 0 butir terakhir), lalu profil, Zod, scoring dengan tes, dan seed (Fase 1).
3. Tambah cadangan soal dan soal verbal dan figural di sela-sela review.

Keputusan yang berubah harus dicatat di `DECISIONS.md` lebih dulu.
