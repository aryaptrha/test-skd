# SKD Personal Test

Website latihan **Seleksi Kompetensi Dasar (SKD)** untuk penggunaan pribadi. Meniru pengalaman CAT BKN: 110 soal, 100 menit, skor otomatis per kategori, dan perbandingan dengan nilai ambang batas.

> Status: **tahap dokumentasi / brainstorming**. Belum ada kode.

## Ringkasan

| Item | Keputusan |
|---|---|
| Pengguna | Hanya pemilik (personal). Akses dikunci Cloudflare Access, tanpa kode login |
| Target | CPNS BPK TA 2026, kebutuhan umum (SKD 2–21 Februari 2027, tentatif) |
| Stack | Vite + React + TypeScript (frontend), Hono di Cloudflare Workers (API) |
| Penyimpanan | Cloudflare D1. Soal disimpan sebagai berkas JSON di git, lalu di-seed ke D1 |
| Hosting | Cloudflare (Workers + static assets), seluruhnya di ekosistem Cloudflare |
| Sumber soal | Dibuat AI (Claude) berdasarkan riset, diverifikasi, dan direview sebelum `approved` |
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

- **Terverifikasi** dari pengumuman resmi BPK TA 2026 (PDF di `docs/`): ambang batas SKD kebutuhan umum TWK 65, TIU 80, TKP 166, kumulatif 311; urutan tahapan; bobot akhir SKD 40% dan SKB 60%.
- **Belum terverifikasi:** jumlah soal (110), durasi (100 menit), dan skor per soal. Pengumuman BPK tidak memuatnya. Kemungkinan ada di Kepmen PANRB 674/2026 yang belum dibaca. Lihat `docs/RESEARCH.md`.
- Formasi di pengumuman adalah **JF Pemeriksa Ahli Pertama**, bukan Ahli Utama. Perlu dikonfirmasi.
- Ambang batas berubah per tahun dan per jenis formasi, jadi harus berupa **konfigurasi**, bukan angka yang ditanam di kode.
