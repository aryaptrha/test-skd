# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Sudah diputuskan di `docs/ARCHITECTURE.md` dan `docs/DECISIONS.md`: Vite + React + TypeScript (SPA), Tailwind CSS, `motion/react`, Recharts, Hono di Cloudflare Workers, D1. Belum ada kode UI.

## Users

Satu orang: pemilik proyek, peserta CPNS BPK TA 2026 (JF Pemeriksa Ahli Pertama, kebutuhan umum). Berlatih di laptop pada malam hari (cahaya redup, setelah bekerja) dan siang hari (ruangan terang), serta di HP untuk latihan singkat dan review saat di perjalanan atau jeda.

## Product Purpose

Alat latihan SKD pribadi: simulasi CAT penuh (110 soal, 100 menit), latihan per komponen, review jawaban, dan analitik terhadap ambang batas (TWK 65, TIU 80, TKP 166, kumulatif 311). Sukses berarti pemilik lolos ambang batas pada SKD tentatif 2 sampai 21 Februari 2027, dan tahu sejak awal komponen serta sub-topik mana yang masih di bawah ambang.

## Positioning

Bukan aplikasi try-out umum. Semua angka (komposisi, durasi, ambang, aturan skor) dibaca dari profil yang bersumber dokumen resmi dan diberi label sumbernya. Soal dibuat AI tetapi hanya masuk ujian setelah lolos verifier dan review pemilik. Satu pengguna, tanpa gamifikasi, leaderboard, atau iklan.

## Operating Context

- Simulasi penuh: 100 menit tanpa jeda di laptop, keyboard (1–5/A–E pilih, panah pindah soal).
- Latihan dan review: sesi pendek, sering di HP.
- Review bank soal: pemilik membaca soal draft, kunci, pembahasan, dan referensi, lalu menandai approved/rejected.
- Koneksi bisa buruk; ujian harus tetap jalan dan menunjukkan status sinkron.

## Capabilities and Constraints

- Fitur MVP: F1 simulasi CAT, F2 latihan per kategori, F3 riwayat dan analitik, F4 review jawaban, F5 manajemen bank soal (`docs/PRD.md`).
- Perilaku layar ujian adalah flag profil (navigasi bebas, ragu-ragu, konfirmasi dua langkah, peringatan sisa waktu 10 dan 1 menit). Perilaku CAT BKN asli belum terverifikasi.
- Tampilan simulasi **tidak** meniru CAT BKN. Yang ditransfer hanya aturan ujian; tata letak dan visual dirancang sendiri untuk fokus (keputusan pemilik, 22 Des 2026).
- Soal bisa memuat SVG (TIU figural) di stem dan opsi.
- Animasi: dilarang menganimasikan angka timer, animasi layout pada grid 110 nomor, atau spring yang menunda klik (`DECISIONS.md` butir 23).
- Fitur dibekukan 19 Januari 2027.

## Brand Commitments

Belum ada nama, logo, atau aset merek. Bahasa antarmuka: Indonesia. Nada: lugas, faktual, tanpa basa-basi motivasi.

## Evidence on Hand

- 110 soal draft di `content/questions/` (TWK 30, TIU 35, TKP 45), lima soal figural ber-SVG.
- Ambang batas dan format dari Kepmen PANRB 321/2024 dan Pengumuman BPK 01/2026. Format 2026 belum terverifikasi (`verified2026: false`), jadi UI harus bisa menampilkan status sumber.
- Tidak ada data riwayat skor nyata. Data contoh untuk desain harus diberi label sintetis.

## Product Principles

1. Latihan harus terasa seperti tekanan ujian sungguhan, tanpa menambah stres yang tidak perlu.
2. Angka selalu jujur: ambang, skor, dan sumbernya terlihat; yang belum terverifikasi diberi label.
3. Kelemahan harus terlihat lebih cepat daripada kekuatan.
4. Tidak ada yang boleh hilang: jawaban, waktu, dan status sinkron selalu dapat dipercaya.

## Accessibility & Inclusion

Navigasi keyboard penuh di layar ujian, kontras memadai untuk sesi 100 menit pada cahaya redup maupun terang, menghormati `prefers-reduced-motion`.
