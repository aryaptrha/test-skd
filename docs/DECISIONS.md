# Keputusan Proyek

Dokumen ini adalah sumber kebenaran untuk keputusan. Jika ada yang berubah, **ubah di sini dulu beserta alasannya**, baru ubah kode dan dokumen lain.

Status:
- **FINAL**: tidak diubah tanpa catatan di bagian Riwayat perubahan.
- **KONFIGURASI**: nilainya belum pasti, jadi disimpan di profil ujian (`content/profiles/*.json`). Mengubahnya tidak menyentuh kode.
- **TERBUKA**: butuh masukan Anda. Desainnya sudah menyerap kemungkinan jawabannya.

Terakhir diperbarui: 22 Desember 2026.

## A. Fakta terkunci

| Fakta | Sumber | Status |
|---|---|---|
| Target: CPNS BPK TA 2026, JF Pemeriksa Ahli Pertama, kebutuhan umum | Pengumuman BPK 01/2026 dan 02/2026 | FINAL |
| Pendaftaran diperpanjang sampai 27 Desember 2026 | Portal ASN (timeline) dan BKN | FINAL |
| SKD tentatif 2 sampai 21 Februari 2027. Jadwal pribadi diumumkan 27 Januari sampai 1 Februari | Pengumuman BPK 01/2026, hlm. 7 | FINAL, bisa berubah |
| 110 soal: TWK 30, TIU 35, TKP 45 | Kepmen PANRB 321/2024, Diktum KEENAM | FINAL untuk profil. Berasal dari TA 2024 |
| Durasi 100 menit (130 menit untuk disabilitas sensorik netra) | Kepmen 321/2024, Diktum KETIGA dan KELIMA | FINAL untuk profil. Berasal dari TA 2024 |
| TWK dan TIU: benar 5, salah atau kosong 0. TKP: bobot 1 sampai 5, kosong 0 | Kepmen 321/2024, Diktum KETUJUH | FINAL untuk profil |
| Nilai maksimum TWK 150, TIU 175, TKP 225, total 550 | Kepmen 321/2024, Diktum KEDELAPAN | FINAL untuk profil |
| Ambang batas umum: TWK 65, TIU 80, TKP 166 (jumlah 311) | Kepmen 321/2024 dan Pengumuman BPK 01/2026 hlm. 5 | FINAL. Dua sumber berbeda tahun, angkanya sama |
| Ambang Papua, Disabilitas, dan Daerah Tertinggal: kumulatif 286 dan TIU 60, **tanpa ambang TWK dan TKP**. Cumlaude dan Diaspora: kumulatif 311 dan TIU 85 | Kepmen 321/2024, Diktum KEEMPAT BELAS sampai KEENAM BELAS | Dicatat. Tidak dipakai untuk profil Anda |
| Bobot akhir: SKD 40%, SKB 60% | Pengumuman BPK 01/2026 | FINAL |
| Kisi-kisi resmi (TWK 5 aspek, TIU 10 sub-materi, TKP 6 aspek) | Kepmen 321/2024, Diktum KEDUA | FINAL. Lihat bagian Topik |

**Catatan keandalan:** angka format (110 soal, 100 menit, skor) dibaca dari Kepmen **TA 2024**. Pengumuman BPK 2026 menyebut Kepmen 674/2026 sebagai dasar, tetapi dokumennya belum terbaca. Ambang batas 2026 identik dengan 2024, jadi format kemungkinan besar sama, tetapi itu kesimpulan, bukan bukti. Profil diberi `formatSource: "kepmen-321-2024"` dan `verified2026: false`.

## B. Keputusan produk

| # | Keputusan | Status |
|---|---|---|
| 5 | **Komponen ujian bersifat generik.** Profil memuat daftar komponen (id, jumlah soal, aturan skor, ambang). Tidak ada tipe `"TWK" \| "TIU" \| "TKP"` yang ditulis di kode. SKB bisa ditambahkan nanti sebagai profil baru tanpa migrasi skema | FINAL |
| 6 | Isi soal tinggal di git (`content/questions/`). Status review disimpan di D1, dikaitkan dengan `id` dan `contentHash`. Soal yang diedit mendapat hash baru, sehingga review kembali ke `draft` | FINAL |
| 7 | Setiap jawaban menyimpan `contentHash` soal saat dikerjakan. Review jawaban lama menampilkan versi soal waktu itu | FINAL |
| 8 | Pemilihan soal: prioritaskan yang belum pernah keluar, lalu sebar topik secara proporsional. Bukan acak murni | FINAL |
| 9 | Target bank: **110 soal `approved` sebelum 5 Januari**, 330 sebelum 25 Januari. Per 22 Desember: 110 soal sudah ditulis (TWK 30, TIU 35, TKP 45) tetapi semuanya `draft`. Yang tersisa adalah review, sekitar 10 soal per hari | Kuantitas TERCAPAI. Review TERBUKA (kapasitas Anda) |
| 10 | Skema soal mendukung SVG di soal dan opsi (`stemSvg`, `options[].svg`). Lima soal figural sudah ada. SVG ditanam lewat `<img>` dengan data URI atau disanitasi, **tidak lewat `innerHTML` mentah**. Verifier menolak SVG yang memuat skrip, `href`, atau elemen eksternal | FINAL |
| 11 | Bobot TKP unik 1 sampai 5 per soal. Dikendalikan flag `tkpUniqueWeights` di profil | KONFIGURASI |
| 12 | Simulasi penuh di laptop. Latihan dan review nyaman di HP. Tidak ada kebutuhan tablet khusus | FINAL |
| 21 | Soal dibuat Claude di luar aplikasi, diverifikasi, lalu diimpor. Tidak ada pembuatan soal di dalam aplikasi | FINAL |
| 22 | SKB tidak dibangun sekarang. Jangan dikerjakan sebelum hasil SKD keluar | FINAL |
| 26 | Aturan TKP: opsi bobot 5 tidak boleh sistematis yang terpanjang. Verifier menolak bila lebih dari 35% soal TKP seperti itu. Alasan: batch pertama melanggar di 44 dari 45 soal, sehingga jawaban bisa ditebak dari panjang kalimat tanpa memahami situasinya. Beda bobot 4 dan 3 harus dapat dijelaskan dengan kriteria yang bisa diperiksa, bukan selera | FINAL |
| 27 | Soal TWK wajib punya `reference` dan `referenceChecked`. `true` hanya bila bunyi sumber primer dibaca dan dicocokkan. Jangan mengarang nomor pasal. Soal ber-`false` ditinjau pemilik lebih dulu | FINAL |
| 28 | Pintu masuk kualitas: `node scripts/verify-questions.mjs` (nanti `pnpm verify:questions`). Setiap soal TIU wajib punya penghitung independen di `scripts/solvers/` dengan metode berbeda dari pembahasan. Soal tidak masuk bank bila verifier gagal. Penghitung membuktikan kunci benar secara hitungan, **bukan** bahwa soalnya jelas atau tidak ambigu | FINAL |
| 29 | Id komponen di data huruf kecil (`twk`, `tiu`, `tkp`) sesuai butir 5. Id soal berpola `<komponen>-NNN` | FINAL |
| 30 | Field `status` di berkas JSON hanya nilai awal saat seed. Status review yang berlaku ada di D1 (butir 6) | FINAL (turunan butir 6) |

### Perilaku layar ujian (belum terverifikasi)

Perilaku CAT BKN (navigasi, urutan komponen, acak, konfirmasi selesai) tidak ditemukan di sumber resmi. Simulasi resmi `cat.bkn.go.id/simulasi` butuh akun. Karena itu semuanya menjadi flag profil, dengan default paling aman:

| Flag | Default | Alasan |
|---|---|---|
| `navigation` | `"free"` | Satu daftar nomor 1 sampai 110, bebas maju dan mundur antar komponen |
| `shuffleQuestions` | `false` | Urutan mengikuti komponen |
| `shuffleOptions` | `false` | Mengacak butuh penyimpanan urutan per percobaan. Tambahkan hanya bila terbukti ada di CAT asli |
| `flagForReview` | `true` | Tombol ragu-ragu |
| `confirmFinish` | `"two-step"` | Konfirmasi menampilkan jumlah soal kosong |
| `warnAtMinutes` | `[10, 1]` | Peringatan sisa waktu |

Cara menutup ketidakpastian ini: jalankan simulasi resmi dan kirim tangkapan layarnya. Jika ada perbedaan, cukup ubah flag, bukan kode.

## C. Keputusan teknis

| # | Keputusan | Status |
|---|---|---|
| 13 | **Cloudflare Workers dengan static assets**, bukan Pages. Dokumentasi Cloudflare menyebut: "For new static sites and full-stack applications, start with Cloudflare Workers" | FINAL |
| 14 | Domain kustom Anda. Domain harus memakai nameserver Cloudflare agar bisa dipasang di Workers. `workers_dev: false` dan `preview_urls: false` supaya tidak ada URL publik | FINAL |
| 15 | Cloudflare Access, One-time PIN. Kebijakan Allow memakai **Include "Emails"** dengan email Anda. **Jangan** memakai Include "Login Methods", karena itu membuka akses ke siapa pun yang bisa menerima email | FINAL |
| 16 | React Router, TanStack Query, Zustand (hanya untuk state sesi ujian) | FINAL |
| 17 | Drizzle ORM dengan D1. **Uji hari pertama:** pastikan `drizzle-kit generate` menghasilkan SQL yang bisa dijalankan `wrangler d1 migrations apply`. Paket Drizzle di dokumentasinya memakai tag `@rc`, jadi versinya dikunci. Jika uji gagal, pakai migrasi SQL tulisan tangan dan Drizzle hanya untuk kueri | FINAL dengan aturan fallback |
| 18 | **pnpm** | FINAL |
| 19 | Workers Builds dari GitHub. Build command: `pnpm test && pnpm verify:questions && pnpm build`. Menjalankan tes di build command tidak ada di dokumentasi, tetapi tidak dilarang. Uji saat setup | FINAL |
| 20 | Dua lingkungan: produksi dan staging. Staging adalah Worker terpisah dengan D1 sendiri lewat `env` di wrangler. Cara resmi mengikat D1 terpisah untuk preview belum terbaca, jadi tidak dipakai | FINAL |
| 23 | **Motion** (`motion/react`) dengan `LazyMotion` dan komponen `m`. `MotionConfig reducedMotion="user"` di root. Fade antar soal 150 sampai 200 ms. Dialog dengan `AnimatePresence`. Status nomor soal dan pilihan jawaban memakai CSS transition 100 sampai 150 ms. **Dilarang:** menganimasikan angka timer, animasi `layout` pada grid 110 nomor, spring atau bounce yang menunda klik. **Tambahan 22 Des:** preferensi gerak pemilik (ease-out, stagger, press, origin, shared element, spring, morph, layout) dirinci di `DESIGN.md` bagian Gerak, tetap di dalam larangan ini. `layoutId`/`layout` butuh `LazyMotion features={domMax}` | FINAL |
| 24 | Timer: komponen kecil terpisah, sisa waktu dihitung dari `endsAt` yang dikoreksi selisih jam server. Halaman soal tidak ikut render ulang tiap detik | FINAL |
| 31 | **`@cloudflare/vite-plugin` dikunci di 1.72.3**, bukan 2.2.2. Versi 2.x tidak lagi membaca `wrangler.jsonc` dan mewajibkan `cloudflare.config.ts`. Hasil `cf migrate --dry-run` menolak `migrations_dir` D1 sebagai "perlu migrasi manual". Dokumen ini ditulis untuk pola `wrangler.jsonc`, jadi 1.x dipakai. Tinjau ulang bila 1.x tidak lagi dirawat | FINAL |
| 32 | Konfigurasi Vitest terpisah (`vitest.config.ts`) dari `vite.config.ts`, supaya plugin Cloudflare tidak ikut termuat saat tes | FINAL |
| 33 | Seed soal (`scripts/seed-questions.mjs`) mengimpor `contentHash` dari `src/shared/domain/schema.ts` agar hash sama dengan Worker. Butuh Node 22.18 ke atas. Opsi `--approve-all-for-dev` hanya untuk lokal dan ditolak bersama `--remote` | FINAL |
| 34 | Worker gagal tertutup: tanpa `ACCESS_TEAM_DOMAIN` dan `ACCESS_AUD`, API menjawab 500. Satu-satunya jalan masuk tanpa Access adalah `DEV_BYPASS_ACCESS="1"` di `.dev.vars` (tidak di-commit), dan itu ditolak bila salah satu variabel Access terisi | FINAL |
| 25 | Verifikasi JWT Access di Worker (pustaka `jose`, cek `iss`, `aud`, `exp`) sebagai lapisan kedua. Batas CPU paket gratis 10 ms per permintaan, jadi cache JWKS dan ukur saat implementasi | FINAL |

Versi paket yang tercatat saat riset (dari registry npm, **cek ulang saat inisialisasi dan kunci dengan lockfile**): hono 5.0.4, vite 8.4.5, wrangler 4.176.2, `@cloudflare/vite-plugin` 2.2.2, motion 15.0.3.

Batas paket gratis yang relevan: D1 5 juta baca dan 100 ribu tulis per hari, `batch()` bersifat atomik, Time Travel 7 hari. Aplikasi satu pengguna jauh di bawah batas ini.

## D. Topik (dari kisi-kisi resmi Kepmen 321/2024)

Topik disimpan di profil sebagai daftar slug per komponen.

| Komponen | Topik |
|---|---|
| TWK | `nasionalisme`, `integritas`, `bela-negara`, `pilar-negara`, `bahasa-negara` |
| TIU | `verbal-analogi`, `verbal-silogisme`, `verbal-analitis`, `numerik-berhitung`, `numerik-deret-angka`, `numerik-perbandingan-kuantitatif`, `numerik-soal-cerita`, `figural-analogi`, `figural-ketidaksamaan`, `figural-serial` |
| TKP | `pelayanan-publik`, `jejaring-kerja`, `sosial-budaya`, `tik`, `profesionalisme`, `anti-radikalisme` |

Pembagian jumlah soal per topik dalam satu ujian tidak ditemukan di sumber. Default: proporsional.

**Sebaran bank soal per 22 Desember (110 soal, semua `draft`):**

| Komponen | Topik dan jumlah |
|---|---|
| TWK (30) | `pilar-negara` 6, `nasionalisme` 6, `integritas` 6, `bahasa-negara` 6, `bela-negara` 6 |
| TIU (35) | `verbal-analogi` 3, `verbal-silogisme` 2, `verbal-analitis` 2, `numerik-berhitung` 1, `numerik-deret-angka` 3, `numerik-perbandingan-kuantitatif` 3, `numerik-soal-cerita` 16, `figural-analogi` 2, `figural-ketidaksamaan` 2, `figural-serial` 1 |
| TKP (45) | `pelayanan-publik` 7, `jejaring-kerja` 9, `sosial-budaya` 7, `tik` 7, `profesionalisme` 8, `anti-radikalisme` 7 |

Pemetaan topik 20 soal TIU numerik awal sudah diterapkan, dan verifier menolak slug di luar daftar resmi. Dua catatan yang belum selesai:
- `numerik-soal-cerita` (16 soal) adalah penampung. Sebagian isinya, misalnya peluang di tiu-014, mungkin lebih tepat di topik lain. Kepmen tidak memberi aturan yang lebih rinci, jadi ini ditinjau saat review.
- Sebaran TIU condong ke numerik (23 dari 35), verbal 7, figural 5. Itu terjadi karena soal numerik paling mudah diverifikasi, bukan karena ada sumber yang menyebut proporsi itu. Kepmen tidak menetapkan pembagian per topik.

## E. Jadwal

| Minggu | Target |
|---|---|
| 23 sampai 29 Des | Inisialisasi proyek, Access aktif, profil, scoring dengan tes, seed soal |
| 30 Des sampai 5 Jan | Simulasi CAT berjalan penuh di produksi. 110 soal approved |
| 6 sampai 12 Jan | Hasil, review jawaban, mode latihan |
| 13 sampai 19 Jan | Riwayat dan analitik |
| **19 Jan** | **Fitur dibekukan.** Setelah ini hanya perbaikan bug dan tambahan soal |

## F. Masih terbuka

| # | Hal | Dampak jika berbeda |
|---|---|---|
| 1 | Isi Kepmen PANRB 674/2026 (belum terbaca) | Ubah profil. Tanpa perubahan kode |
| 2 | Perilaku CAT asli | Ubah flag profil |
| 3 | Aturan bobot TKP (apakah boleh sama dalam satu soal) | Ubah `tkpUniqueWeights` |
| 4 | Aturan peringkat saat nilai seri | Tidak memengaruhi aplikasi |
| 5 | Kapasitas review soal per hari (butir 9) | Turunkan target bank |
| 6 | **Review 110 soal: 0 dari 110 `approved`.** Prioritas: 9 TWK ber-`referenceChecked: false` (twk-007, 008, 011, 012, 015, 017, 022, 023, 030), TKP yang pembeda bobotnya subjektif, dan tiu-021 sampai 025 yang hanya diverifikasi penghitung | Soal yang gagal review harus diganti |
| 7 | **Tidak ada cadangan.** 110 soal sama dengan satu simulasi. Satu soal ditolak berarti simulasi tidak bisa dimulai (aturan mulai di `ARCHITECTURE.md`: tolak bila komposisi kurang), dan prioritas soal baru (butir 8) tidak bermakna karena semua soal terpakai | Tambah cadangan sebelum review selesai, mis. 10 sampai 15 soal per komponen |
| 8 | Sebaran TIU condong ke numerik (bagian D) | Tambah soal verbal dan figural di batch berikutnya |
| 9 | Pemetaan 16 soal `numerik-soal-cerita` (bagian D) | Ubah slug di berkas soal |

## Riwayat perubahan

| Tanggal | Perubahan | Alasan |
|---|---|---|
| 2026-12-22 | Dokumen dibuat. Stack diubah dari Next.js dan IndexedDB ke Vite, Hono, dan D1 | Hosting dan database di Cloudflare |
| 2026-12-22 | Format SKD dinaikkan dari sekunder ke terverifikasi (TA 2024) | Kepmen 321/2024 dibaca dari gambar halaman |
| 2026-12-22 | Topik 20 soal TIU numerik awal dipetakan ke slug resmi. Bagian D diganti dengan tabel sebaran | Pemetaan diterapkan (58b2cf0) |
| 2026-12-22 | `DESIGN.md` (seed) dan `PRODUCT.md` ditambahkan. Dunia visual: dompet tiket maskapai era jet. Butir 23 diperluas dengan preferensi gerak | Sesi desain dengan pemilik |
| 2026-12-22 | Scaffold proyek, domain, dan Worker dibuat. Butir 31 sampai 34 ditambahkan. Bank sekarang 155 soal (TWK 45, TIU 50, TKP 60), semua `draft` | Implementasi Fase 0 sampai 1 |
| 2026-12-22 | Bank mencapai 110 soal (30/35/45), semua `draft`. Butir 9 dan 10 diperbarui, butir 26 sampai 30 ditambahkan, butir terbuka 6 sampai 9 ditambahkan | Batch 2 dan 3 (28e57cb). Revisi bias panjang opsi TKP menghasilkan butir 26 |
