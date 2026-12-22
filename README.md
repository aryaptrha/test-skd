# SKD Personal Test

Website latihan **Seleksi Kompetensi Dasar (SKD)** untuk penggunaan pribadi. Meniru pengalaman CAT BKN: 110 soal, 100 menit, skor otomatis per kategori, dan perbandingan dengan nilai ambang batas.

> Status: **aplikasi berjalan secara lokal** (Fase 1 sampai 4 sebagian besar selesai). Bank soal 155 soal, semuanya `draft`, menunggu review. Belum ada deploy ke Cloudflare. Perintah: `pnpm dev`, `pnpm test`, `pnpm verify:questions`, `pnpm build`. Menjalankan lokal: lihat bagian Menjalankan.

## Ringkasan

| Item | Keputusan |
|---|---|
| Pengguna | Hanya pemilik (personal). Akses dikunci Cloudflare Access, tanpa kode login |
| Target | CPNS BPK TA 2026, kebutuhan umum (SKD 2–21 Februari 2027, tentatif) |
| Stack | Vite + React + TypeScript, Hono di Cloudflare Workers, Motion untuk animasi, pnpm |
| Penyimpanan | Cloudflare D1. Soal disimpan sebagai berkas JSON di git, lalu di-seed ke D1 |
| Hosting | Cloudflare (Workers + static assets), seluruhnya di ekosistem Cloudflare |
| Sumber soal | Dibuat AI (Claude) berdasarkan riset, diverifikasi, dan direview sebelum `approved` |
| MVP | Simulasi CAT penuh, latihan per kategori, riwayat dan analitik |

## Daftar dokumen

| Dokumen | Isi |
|---|---|
| [docs/DECISIONS.md](docs/DECISIONS.md) | Semua keputusan, status, jadwal, dan hal yang masih terbuka |
| [docs/RESEARCH.md](docs/RESEARCH.md) | Format SKD, penilaian, ambang batas, kisi-kisi, status verifikasi sumber |
| [docs/PRD.md](docs/PRD.md) | Tujuan, fitur, user story, di luar cakupan |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, struktur folder, scoring engine, timer, penyimpanan |
| [docs/QUESTION-BANK.md](docs/QUESTION-BANK.md) | Skema soal, aturan TKP, alur impor, kontrol kualitas soal AI |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Fase pengerjaan, risiko, pertanyaan terbuka |

## Catatan penting

- **Terverifikasi** dari pengumuman resmi BPK TA 2026 (PDF di `docs/`): ambang batas SKD kebutuhan umum TWK 65, TIU 80, TKP 166, kumulatif 311; urutan tahapan; bobot akhir SKD 40% dan SKB 60%.
- **Terverifikasi dari Kepmen PANRB 321/2024 (TA 2024):** 110 soal (30/35/45), durasi 100 menit, skor TWK/TIU 5 per benar, TKP 1 sampai 5, dan kisi-kisi resmi. Kepmen 674/2026 (TA 2026) belum terbaca, jadi angka ini dianggap berlaku untuk 2026 dengan tanda `verified2026: false`.
- **Belum diketahui:** perilaku antarmuka CAT, aturan bobot TKP, aturan seri. Semuanya dijadikan flag profil. Lihat `docs/DECISIONS.md` dan `docs/RESEARCH.md`.
- Semua keputusan proyek dicatat di `docs/DECISIONS.md`. Perubahan harus dicatat di sana lebih dulu.
- Target: **JF Pemeriksa Ahli Pertama** BPK, kebutuhan umum (dikonfirmasi pemilik).
- Ambang batas berubah per tahun dan per jenis formasi, jadi harus berupa **konfigurasi**, bukan angka yang ditanam di kode.

## Menjalankan

```
pnpm install
pnpm exec wrangler d1 migrations apply skd-lab --local
node scripts/seed-questions.mjs --local --run --approve-all-for-dev   # hanya lokal, melewati review
echo 'DEV_BYPASS_ACCESS="1"' > .dev.vars                              # hanya lokal
pnpm dev
```

`--approve-all-for-dev` menandai semua soal `approved` di D1 lokal supaya aplikasi bisa dicoba. Ditolak bersama `--remote`. Di produksi soal harus direview lewat halaman `/bank`.
