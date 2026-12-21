# SKD Personal Test

Website latihan **Seleksi Kompetensi Dasar (SKD)** untuk penggunaan pribadi. Meniru pengalaman CAT BKN: 110 soal, 100 menit, skor otomatis per kategori, dan perbandingan dengan nilai ambang batas.

> Status: **tahap dokumentasi / brainstorming**. Belum ada kode.

## Ringkasan

| Item | Keputusan |
|---|---|
| Pengguna | Hanya pemilik (personal), tanpa login |
| Stack | Next.js (App Router) + TypeScript |
| Penyimpanan | Local-first (IndexedDB di browser), tanpa backend wajib |
| Sumber soal | Gabungan: input manual + dibuat AI, semua melewati review |
| MVP | Simulasi CAT penuh, latihan per kategori, riwayat dan analitik |

## Daftar dokumen

| Dokumen | Isi |
|---|---|
| [docs/RESEARCH.md](docs/RESEARCH.md) | Format SKD, penilaian, ambang batas, kisi-kisi, status verifikasi sumber |
| [docs/PRD.md](docs/PRD.md) | Tujuan, fitur, user story, di luar cakupan |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, struktur folder, scoring engine, timer, penyimpanan |
| [docs/QUESTION-BANK.md](docs/QUESTION-BANK.md) | Skema soal, aturan TKP, alur impor, kontrol kualitas soal AI |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Fase pengerjaan, risiko, pertanyaan terbuka |

## Catatan penting

- Angka regulasi (110 soal, 100 menit, ambang batas 65/80/166) baru berstatus **sekunder**: konsisten di banyak sumber, tetapi belum dibaca dari Kepmen resmi. Format dan ambang batas sekolah kedinasan belum ditemukan sama sekali. Lihat `docs/RESEARCH.md` untuk status per fakta dan langkah verifikasi manual.
- Ambang batas berubah per tahun dan per jenis formasi, jadi harus berupa **konfigurasi**, bukan angka yang ditanam di kode.
