# Product Requirements

## Tujuan

Membuat alat latihan SKD pribadi yang terasa seperti CAT BKN, supaya terbiasa dengan format, tekanan waktu, dan bisa melacak kemajuan terhadap ambang batas.

## Keputusan

| Topik | Keputusan |
|---|---|
| Pengguna | Satu orang. Akses dikunci Cloudflare Access, tanpa fitur login di aplikasi |
| Data | Disimpan di Cloudflare D1, bisa dibuka dari perangkat mana pun |
| Soal | Dibuat AI (Claude) lewat riset, wajib diverifikasi dan direview |
| Target | CPNS BPK TA 2026, kebutuhan umum |
| Cakupan MVP | Simulasi CAT, latihan per kategori, riwayat dan analitik |

## Fitur

### F1. Simulasi CAT penuh (prioritas utama)
- Komposisi 30 TWK + 35 TIU + 45 TKP = 110 soal, diambil acak dari bank soal.
- Timer 100 menit, tetap akurat setelah refresh atau tab ditutup.
- Panel nomor soal dengan status belum/sudah/ragu-ragu.
- Navigasi bebas, tanda ragu-ragu, konfirmasi sebelum selesai.
- Selesai otomatis saat waktu habis.
- Halaman hasil: skor per komponen, total, status lolos tiap ambang batas.

### F2. Latihan per kategori
- Pilih TWK, TIU, atau TKP, dan optional sub-topik.
- Jumlah soal bisa diatur, timer opsional.
- Mode belajar: umpan balik dan pembahasan langsung setelah menjawab.

### F3. Riwayat dan analitik
- Daftar percobaan beserta skor.
- Grafik tren skor per komponen terhadap garis ambang batas.
- Akurasi per sub-topik untuk melihat area lemah.
- Rata-rata waktu per soal.

### F4. Review jawaban
- Setelah selesai: lihat tiap soal, jawaban sendiri, kunci, dan pembahasan.
- Filter: salah saja, ragu-ragu, per komponen.

### F5. Manajemen bank soal
- Impor JSON/CSV.
- Daftar soal dengan status review (draft/approved).
- Hanya soal `approved` yang masuk ke ujian.

## User story

- Sebagai peserta, saya ingin mengerjakan 110 soal dalam 100 menit agar terbiasa dengan tekanan waktu.
- Sebagai peserta, saya ingin refresh halaman tanpa kehilangan jawaban dan sisa waktu.
- Sebagai peserta, saya ingin tahu komponen mana yang di bawah ambang batas.
- Sebagai peserta, saya ingin melihat sub-topik terlemah agar belajar lebih terarah.
- Sebagai pemilik bank soal, saya ingin menandai soal AI sebagai sudah direview sebelum dipakai.

## Persyaratan non-fungsional

- **Ketahanan:** state ujian disimpan setiap perubahan jawaban.
- **Akurasi timer:** berbasis waktu absolut (`endsAt`), bukan hitungan interval.
- **Responsif:** simulasi penuh di laptop. Latihan dan review nyaman di HP.
- **Animasi:** memakai Motion secara terukur agar UI intuitif. Menghormati `prefers-reduced-motion`, tidak menganimasikan timer.
- **Aksesibilitas:** navigasi keyboard (1–5/A–E untuk pilih, panah untuk pindah soal), kontras memadai.
- **Privasi dan akses:** seluruh situs di belakang Cloudflare Access. Tidak ada halaman atau API publik.
- **Tahan koneksi buruk:** jawaban ditulis lokal dulu lalu disinkronkan, ujian tidak boleh berhenti karena request gagal.
- **Konfigurabel:** ambang batas dan komposisi soal berupa profil, bukan konstanta di kode.

## Di luar cakupan (MVP)

- Login buatan sendiri, multi-user, leaderboard.
- Pembuatan soal AI di dalam aplikasi. Soal dibuat di luar (sesi Claude), disimpan sebagai berkas JSON di git, lalu di-seed.
- Soal SKB (Tes Kemampuan Umum/Khusus). Ditunda sampai SKD selesai.
- Proctoring atau mode kunci layar.
- Aplikasi mobile native.

## Kriteria sukses

- Satu simulasi penuh bisa dijalani dari awal hingga hasil tanpa error, termasuk skenario refresh di tengah ujian.
- Skor yang dihitung sama dengan perhitungan manual pada set uji.
- Bank soal awal minimal cukup untuk tiga simulasi tanpa pengulangan (lihat `QUESTION-BANK.md`).
