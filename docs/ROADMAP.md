# Roadmap, Risiko, dan Pertanyaan Terbuka

## Fase

### Fase 0. Verifikasi dan fondasi
- [x] Ambang batas kebutuhan umum terkunci dari pengumuman BPK TA 2026: 65 / 80 / 166 (kumulatif 311).
- [ ] **(Manual, Anda)** Ambil Kepmen PANRB 674/2026 dari JDIH untuk jumlah soal, durasi, dan skor TKP.
- [ ] **(Manual, Anda)** Konfirmasi jabatan: pengumuman memuat Pemeriksa **Ahli Pertama**, bukan Ahli Utama. Cek juga batas pendaftaran (PDF 21 Des, portal 27 Des).
- [ ] **(Manual, Anda)** Daftar dan jalankan simulasi `cat.bkn.go.id/simulasi`, catat/screenshot perilaku antarmuka.
- [x] Profil awal: **BPK CPNS 2026 kebutuhan umum**. Profil kedinasan tidak dibuat.
- [ ] Profil dibuat dengan `verified.format: false` sampai jumlah soal dan durasi terbaca dari Kepmen.
- [ ] Hapus asumsi pembanding seri (TKP → TIU → TWK) dari kode; tidak terverifikasi.
- [ ] Inisialisasi proyek Vite + React + TypeScript dengan Hono di Workers, D1, dan Cloudflare Access.

### Fase 1. Domain dan data
- [ ] Skema Zod untuk `Question` dan `ExamProfile`.
- [ ] Scoring engine + unit test (kasus di `ARCHITECTURE.md`).
- [ ] Logika pemilihan soal acak.
- [ ] Schema Dexie dan repository.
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
- [ ] Mode gelap dan responsif tablet.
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

Terjawab: jalur (CPNS BPK umum), tahun acuan (TA 2026), hosting dan data (Cloudflare), framework (Vite + Hono).

1. **Jabatan:** Pemeriksa Ahli Pertama atau Ahli Utama? Menentukan apakah dokumen ini berlaku untuk Anda.
2. **Jumlah soal, durasi, skor TKP:** menunggu Kepmen 674/2026.
3. **Soal TIU figural:** SVG buatan sendiri atau dilewati dulu?
4. **Kisi-kisi sub-topik:** daftar final per komponen. Sementara memakai daftar sekunder di `RESEARCH.md`.

## Langkah berikutnya

Selesaikan Fase 0, terutama verifikasi angka resmi. Setelah itu Fase 1 bisa dimulai tanpa risiko mengubah konstanta di tengah jalan.
