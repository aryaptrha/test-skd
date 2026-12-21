# Roadmap, Risiko, dan Pertanyaan Terbuka

## Fase

### Fase 0. Verifikasi dan fondasi
- [ ] **(Manual, Anda)** Baca PDF Kepmen 321/2024 dan cari Kepmen 2026 (apakah "674/2026" ada) untuk mengunci ambang batas. Lihat `RESEARCH.md` bagian 8.
- [ ] **(Manual, Anda)** Daftar dan jalankan simulasi `cat.bkn.go.id/simulasi`, catat/screenshot perilaku antarmuka.
- [ ] Putuskan profil awal: **CPNS umum**. Profil kedinasan ditunda sampai ada dokumen resmi (belum ada angka terverifikasi).
- [ ] Sampai verifikasi selesai, profil CPNS 2024 dibuat dengan `verified: false`.
- [ ] Hapus asumsi pembanding seri (TKP → TIU → TWK) dari kode; tidak terverifikasi.
- [ ] Inisialisasi proyek Next.js + TypeScript.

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
| Data hilang (clear browser) | Riwayat dan bank soal hilang | Ekspor/impor berkala |
| Timer drift saat tab di background | Sisa waktu tidak akurat | Pakai `endsAt` absolut |
| Bank soal terlalu kecil | Soal berulang cepat | Target kuantitas bertahap |
| Pelanggaran hak cipta | Masalah hukum jika dibagikan | Tidak menyalin soal pihak lain |

## Pertanyaan terbuka

1. **Jalur seleksi:** Anda mengincar CPNS atau sekolah kedinasan? Format dan ambang batas kedinasan belum ditemukan di sumber resmi, jadi jawaban ini menentukan profil mana yang dibuat dulu.
2. **Tahun acuan:** pakai ketentuan 2024 (Kepmen 321/2024), atau 2026 (Kepmen 674/2026 bila terbukti ada)? Perlu dibaca manual.
3. **Soal TIU figural:** butuh gambar. Dibuat bagaimana (SVG, gambar hasil AI, atau dilewati dulu)?
4. **Sinkronisasi antar perangkat:** apakah suatu saat perlu pindah laptop/HP? Jika ya, pertimbangkan backend ringan nanti.
5. **Hosting:** hanya lokal (`npm run dev`) atau di-deploy agar bisa dibuka dari mana saja?
6. **Kisi-kisi sub-topik:** daftar final topik per komponen setelah verifikasi.

## Langkah berikutnya

Selesaikan Fase 0, terutama verifikasi angka resmi. Setelah itu Fase 1 bisa dimulai tanpa risiko mengubah konstanta di tengah jalan.
