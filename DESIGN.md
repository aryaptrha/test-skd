---
name: SKD Lab
description: Alat latihan SKD pribadi dengan dunia visual dompet tiket maskapai era jet. Satu simulasi adalah satu tiket berisi tiga kupon.
---

<!-- SEED: established with the user before implementation; re-run /impeccable document once there's code to capture the actual tokens and components. -->

# Design

Dokumen ini adalah panduan visual. Fakta produk ada di `PRODUCT.md`, keputusan teknis di `docs/DECISIONS.md`. Bila dokumen ini bertentangan dengan `DECISIONS.md` soal perilaku (misalnya timer atau batas animasi), `DECISIONS.md` yang benar.

Status: **seed**. Nilai di bawah adalah arah yang dipilih pemilik pada 22 Desember 2026, bukan token yang sudah terukur dari kode. Setelah UI pertama jadi, jalankan `/impeccable document` untuk mengganti seed ini dengan token sebenarnya.

## Overview

**Dunia: dompet tiket maskapai era jet.** Kupon kertas bertembusan karbon, field berpenggaris garis rambut, angka karbon ungu, cap tinta, dan warna resmi maskapai (navy dan merah). Dunia ini dipilih karena pas dengan cara SKD bekerja: satu ujian berisi tiga bagian berurutan (TWK, TIU, TKP), masing-masing punya angka yang harus tercapai, dan setiap status perlu tercatat tanpa ada yang hilang.

**Pemetaan inti:**

| Dunia tiket | Produk |
|---|---|
| Satu tiket | Satu percobaan (simulasi atau latihan) |
| Tiga kupon | Tiga komponen dari profil ujian (TWK, TIU, TKP) |
| Field berpenggaris | Metadata soal: nomor, komponen, topik, sisa kosong |
| Angka karbon | Semua angka yang terisi: skor, ambang, timer, hitungan |
| Cap | Status akhir: LOLOS, DI BAWAH AMBANG, APPROVED, DRAFT, VOID |
| Tepi berperforasi | Pemisah antarkupon dan penanda kupon aktif |

**The Working Screen Rule.** Dunia ini hanya menyumbang empat hal: huruf, palet, kepadatan, dan satu gerak khas (cap). Tata letak, navigasi, dan kontrol tetap standar web. Tombol tetap tombol, tab tetap tab, tabel tetap tabel. Kalau sebuah layar lebih mirip tiket daripada aplikasi latihan, dunia ini sudah kebablasan.

**The Plain Words Rule.** Metafora tiket hanya ada di visual. Teks antarmuka memakai bahasa ujian biasa: "Soal 47", "Komponen TIU", "Ragu-ragu", "Selesai". Tidak ada "Kupon", "Penerbangan", atau "Boarding" di label.

**The Quiet Exam Rule.** Layar ujian adalah tempat paling tenang di aplikasi. Cap tidak muncul di layar ujian, warna terbatas, dan gerak dibatasi ketat. Karakter dunia tampil penuh di hasil, riwayat, dan bank soal.

### Elemen khas

- **Kupon.** Panel kertas putih dengan garis rambut 1px dan tepi kiri berperforasi. Satu kupon untuk tiap komponen di panel nomor, hasil, dan riwayat.
- **Field berpenggaris.** Baris label kecil kapital di atas nilai karbon, dipisah garis rambut vertikal. Dipakai di kepala soal dan ringkasan percobaan.
- **Sel nomor.** Persegi kecil berisi angka. Empat status: kosong (garis luar), terjawab (isi navy), ragu (isi kuning stabilo), posisi sekarang (cincin ungu). Status tidak boleh hanya dibedakan oleh warna (lihat Do's and Don'ts).
- **Cap.** Teks kapital bergaris ganda, diputar sekitar −3°. Hanya di hasil dan bank soal.

### Gerak (motion)

Preferensi pemilik: easing yang cepat di awal dan berhenti halus, stagger, tekan yang terasa fisik, menu yang muncul dari tombol pemicunya, shared element, spring, morph, dan layout animation. Semuanya dipakai, dengan batas dari `DECISIONS.md` butir 23.

**The Fast Start, Soft Stop Rule.** Tidak ada gerak `linear`. Semua yang masuk atau berpindah memakai ease-out. Yang keluar memakai kurva sama dengan durasi sekitar 70%.

| Nama | Nilai | Dipakai untuk |
|---|---|---|
| `ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Bawaan: fade, menu, perubahan status |
| `ease-out-long` | `cubic-bezier(0.16, 1, 0.3, 1)` | Perpindahan jauh: sheet, dialog, transisi halaman |
| `spring-snap` | `{ type: "spring", visualDuration: 0.22, bounce: 0 }` | Shared element, layout, cincin posisi. Satu-satunya spring di layar ujian |
| `spring-soft` | `{ type: "spring", visualDuration: 0.3, bounce: 0.12 }` | Sheet yang bisa diseret, lepas tekan tombol di luar layar ujian |
| `spring-stamp` | `{ type: "spring", visualDuration: 0.28, bounce: 0.25 }` | Cap yang mendarat di halaman hasil dan bank soal |

| Durasi | Nilai | Dipakai untuk |
|---|---|---|
| `instant` | 70 ms | Fase turun saat tombol ditekan |
| `fast` | 120 ms | Status sel nomor, pilihan jawaban, hover |
| `base` | 180 ms | Ganti soal, menu, popover |
| `slow` | 280 ms | Dialog, sheet, shared element antarhalaman |
| `reveal` | 400 ms | Urutan cap di halaman hasil. Batas atas mutlak |

**1. Press.** Tombol terasa ditekan secara fisik. Tombol utama punya tepi bawah 2px yang lebih gelap. Saat ditekan, tombol turun 1px, tepi bawahnya menyusut ke 1px, dan skalanya 0.98, dalam `instant`. Saat dilepas, tombol naik kembali dengan `spring-snap` di layar ujian dan `spring-soft` di tempat lain. Tombol keyboard 1–5 atau A–E memicu tekan yang sama pada opsi yang dipilih, supaya keyboard dan mouse terasa sama. Tekan tidak pernah menunda aksi: aksi jalan saat ditekan, animasi menyusul.

**2. Origin.** Menu, popover, select, dan tooltip tumbuh dari tombol pemicunya: skala 0.96 ke 1 dan opacity 0 ke 1 dalam `base`, dengan `transform-origin` di sisi pemicu. Bila memakai Radix, pakai variabel `--radix-*-content-transform-origin`. Dialog konfirmasi selesai tumbuh dari tombol "Selesai" (lihat Morph). Sheet nomor soal di HP naik dari tepi bawah.

**3. Stagger.** Jarak 25–30 ms antarelemen, total paling lama 150 ms. Elemen setelah urutan keenam muncul bersamaan. Dipakai untuk opsi A–E saat ganti soal (25 ms, total 100 ms), baris riwayat, dan tiga kupon di hasil (60 ms, karena hanya tiga). Opsi sudah bisa diklik sebelum stagger selesai.

**4. Shared element (`layoutId`).**
- Cincin "posisi sekarang" berpindah dari sel lama ke sel baru dengan `spring-snap`. Hanya satu elemen ini yang bergerak, sedangkan grid 110 sel tetap diam.
- Penanda tab komponen aktif (TWK, TIU, TKP) bergeser antartab.
- Baris percobaan di riwayat berubah menjadi kepala tiket di halaman hasil.
- Baris soal di bank soal berubah menjadi panel detail.

**5. Morph.**
- Tombol "Selesai" berubah bentuk menjadi dialog konfirmasi, dalam `slow`.
- Ikon ragu-ragu berubah dari garis luar menjadi terisi.
- Indikator sinkron berubah dari titik menjadi putaran, lalu menjadi centang.
- Sel nomor berganti status dengan transisi CSS warna dan garis dalam `fast`, tanpa transform.

**6. Spring.** Hanya untuk gerak yang punya massa: shared element, sheet yang diseret, lepas tekan, dan cap. Semua spring bisa dipotong di tengah jalan oleh input baru. Di layar ujian `bounce` selalu 0.

**7. Layout animation.** Dipakai saat daftar berubah bentuk: filter review ("Salah saja", "Ragu-ragu"), accordion pembahasan di mode latihan, filter bank soal, dan baris hasil yang dibuka. Pakai `layout` bersama `AnimatePresence mode="popLayout"`.

**The Never Animate Rule.** Angka timer, grid 110 nomor sebagai `layout`, dan teks soal saat ganti soal tidak pernah dianimasikan. Teks soal hanya fade di `base`. Sumber: `DECISIONS.md` butir 23 dan 24.

**Catatan teknis.** `layout` dan `layoutId` butuh fitur `domMax` di `LazyMotion`, karena `domAnimation` tidak memuatnya. Animasikan hanya `transform` dan `opacity`. Satu-satunya pengecualian adalah status sel nomor, yang memakai transisi CSS warna.

**Reduced motion.** `MotionConfig reducedMotion="user"` di root. Bila aktif: transform, layout, dan stagger mati, shared element dan morph menjadi crossfade `fast`, tekan hanya mengubah warna, dan cap langsung tampil tanpa pendaratan.

## Colors

**Strategi: Restrained dengan warna yang bekerja.** Dasarnya stok kertas dan navy maskapai. Tiga warna lain masing-masing punya satu tugas dan tidak boleh dipinjam untuk tugas lain.

Ada tema terang dan gelap, karena latihan terjadi siang di ruangan terang dan malam di cahaya redup. Ikuti `prefers-color-scheme`, dengan pengalih manual (`data-theme`). Nilai di bawah sudah ditetapkan saat eksplorasi. Rasio kontras harus diukur ulang saat implementasi.

| Peran | Terang | Gelap | Tugas |
|---|---|---|---|
| `stock` (latar) | `#ECEAE3` | `#0B1428` | Latar halaman di bawah kupon |
| `coupon` (permukaan) | `#FBFAF6` | `#132042` | Kupon, kartu soal, dialog |
| `carrier-navy` | `#14254F` | `#050B18` | Bar atas, tombol utama, sel terjawab (terang) |
| `ink` | `#101B36` | `#E9E6DD` | Teks utama |
| `ink-muted` | `#5A6378` | `#9AA3B8` | Label field, keterangan |
| `rule` | `#14254F` @ 100% / `#CFCABD` | `#2A3A63` | Garis rambut: tegas untuk tepi kupon, lembut untuk pemisah baris |
| `carbon` | `#5B3F8C` | `#A894D6` | Angka terisi, jawaban terpilih, cincin posisi, fokus |
| `carbon-wash` | `#EDE8F5` | `#2A2550` | Latar opsi terpilih |
| `jet-red` | `#C8322B` | `#F0766B` | Hanya untuk di bawah ambang, VOID, dan gagal sinkron |
| `highlighter` | `#F2D13A` | `#E8C640` | Hanya untuk ragu-ragu. Teks di atasnya selalu `#101B36` |

**The One Job Rule.** Merah hanya berarti "belum aman" (di bawah ambang, ditolak, gagal sinkron). Kuning stabilo hanya berarti ragu-ragu. Ungu karbon hanya berarti "terisi atau dipilih". Tidak ada hijau. Status LOLOS memakai cap navy di terang dan cap ungu karbon di gelap, karena lulus adalah keadaan normal yang diharapkan, bukan perayaan.

**The No Gradient Rule.** Warna rata, tanpa gradien, tanpa glow. Tekstur kertas boleh ada hanya sebagai noise sangat halus (opacity ≤ 3%) di `stock`, tidak di `coupon`, dan tidak sama sekali di tema gelap.

## Typography

Satu keluarga, dua lebar. **Barlow Semi Condensed** untuk suara maskapai: label kapital, kepala kupon, timer, skor, dan cap. **Barlow** lebar normal untuk membaca: stem soal, opsi, dan pembahasan. Keduanya tersedia di Google Fonts. Pastikan `font-variant-numeric: tabular-nums` benar-benar berlaku pada kedua bobot yang dipakai. Bila tidak, ganti hanya peran angka, dan catat di sini.

| Peran | Wajah | Ukuran / tinggi baris | Bobot | Catatan |
|---|---|---|---|---|
| `timer` | Semi Condensed | 32px / 1 | 600 | Angka tabular. Tidak dianimasikan |
| `score-display` | Semi Condensed | 56px / 1 | 700 | Skor di halaman hasil, angka karbon |
| `stem` | Barlow | 24px / 1.5 (HP 19px) | 500 | Lebar maksimal 68ch. Stem TKP bisa panjang |
| `option` | Barlow | 19px / 1.45 (HP 17px) | 400 | |
| `field-value` | Semi Condensed | 20px / 1.2 | 600 | Nilai di field berpenggaris, ungu karbon |
| `label` | Semi Condensed | 12px / 1.2 | 600 | Kapital, `letter-spacing: 0.08em`, `ink-muted` |
| `body` | Barlow | 16px / 1.6 | 400 | Pembahasan, teks umum |
| `stamp` | Semi Condensed | 14–28px | 700 | Kapital, `letter-spacing: 0.14em` |

**The Carbon Numeral Rule.** Setiap angka yang berubah atau dibandingkan (timer, skor, ambang, hitungan, nomor soal) memakai angka tabular dan rata kanan di kolomnya, sehingga angka tidak bergoyang saat berubah.

**The Reading Comes First Rule.** Kapital dan huruf condensed hanya untuk label pendek. Stem, opsi, dan pembahasan selalu Barlow normal dengan huruf campuran.

## Layout

**Layar ujian (laptop, ≥ 1280px).** Bar navy 56–64px di atas, berisi judul, komponen aktif, status sinkron, dan timer di kanan. Di bawahnya dua kolom: kupon soal di kiri dan panel nomor 440–460px di kanan. Panel berisi tiga kupon bertumpuk dengan grid 15 kolom. Semuanya harus muat tanpa gulir di **1366×768**. Itu ukuran uji minimal, bukan 1440×900.

**1024–1279px.** Panel menyempit ke 360px dengan grid 10 kolom. Kupon soal tetap lebih lebar dari panel.

**HP (< 768px).** Satu kolom. Bar atas menyusut menjadi nomor soal, timer, dan status sinkron. Panel nomor menjadi bottom sheet yang dibuka tombol "Peta soal", dengan strip ringkas tiga kupon (hitungan terjawab/total) selalu terlihat. Navigasi soal ada di bawah dalam jangkauan jempol. Simulasi penuh di HP diperbolehkan tetapi bukan target utama (`DECISIONS.md` butir 12).

**Ritme.** Kelipatan 4px dengan langkah 4, 8, 12, 16, 24, 32, 48, 64. Ruang di atas judul lebih besar dari ruang di bawahnya. Sel nomor minimal 28px di laptop dan 40px target sentuh di HP.

**The Fixed Scale Rule.** Semua grafik skor memakai skala sumbu yang sama antarpercobaan, dan garis ambang selalu ada di posisi tetap. Garis ambang memakai garis putus `jet-red`. Percobaan yang dibandingkan harus bisa dibaca sekilas tanpa membaca angka sumbu.

## Elevation & Depth

**Rata.** Kedalaman datang dari kertas di atas stok: `coupon` di atas `stock`, dipisah garis rambut 1px. Kupon, kartu, dan panel tidak memakai bayangan.

**The Paper Stack Rule.** Bayangan hanya untuk yang benar-benar melayang di atas halaman: dialog, sheet, menu, dan popover. Bentuknya satu bayangan tegas (`0 8px 24px` navy pada opacity 18%) ditambah garis 1px. Tema gelap memakai garis yang lebih terang, bukan bayangan yang lebih gelap.

Satu-satunya "kedalaman" pada kontrol adalah tepi bawah 2px pada tombol utama, yang menyusut saat ditekan (lihat Press).

## Shapes

**Sudut tegak.** Radius 0 untuk kupon dan panel, 2px untuk tombol, input, dan sel nomor. Tidak ada bentuk pil dan tidak ada lingkaran besar, kecuali titik status sinkron.

**Perforasi.** Tepi kiri kupon berupa garis putus 6px yang mewakili sobekan. Kupon aktif memakai perforasi `jet-red`, kupon lain `carrier-navy`. Perforasi juga memisahkan ringkasan dari detail di tiket hasil.

**Cap.** Persegi panjang bergaris ganda (luar 3px, dalam 1px), diputar −3° sampai −4°, dengan teks kapital. Cap boleh sedikit menimpa tepi kupon, satu-satunya elemen yang boleh keluar dari grid.

**Fokus.** Cincin 2px `carbon` dengan offset 2px pada semua elemen interaktif. Tidak pernah dihilangkan.

## Do's and Don'ts

**Do**
- Bedakan status sel nomor dengan bentuk selain warna: garis luar (kosong), isi penuh (terjawab), isi kuning plus sudut terlipat atau tanda kecil (ragu), cincin tebal (posisi sekarang).
- Tampilkan label sumber pada setiap angka profil yang belum terverifikasi, misalnya "Format TA 2024, belum terverifikasi untuk 2026". Labelnya kecil dan jujur, tidak disembunyikan.
- Tampilkan status sinkron di bar atas setiap saat: tersinkron, menunggu (dengan jumlah), atau gagal.
- Uji layar ujian di 1366×768, tema terang dan gelap, dengan keyboard saja.
- Beri label "data contoh" pada semua data riwayat atau skor sintetis di mockup dan seed demo.

**Don't**
- Jangan meniru tampilan CAT BKN (keputusan pemilik). Yang ditiru hanya aturannya.
- Jangan memakai cap di layar ujian. Ragu-ragu ditandai di sel nomor dan tombol, bukan dengan cap di soal.
- Jangan memakai merah untuk aksi utama seperti "Mulai" atau "Selesai". Aksi utama memakai navy. Merah hanya untuk "belum aman".
- Jangan menambah hijau, konfeti, lencana, streak, atau bahasa motivasi. Produk ini tanpa gamifikasi.
- Jangan menggambar ornamen penerbangan: pesawat, bola dunia, peta rute, barcode dekoratif, atau logo maskapai palsu. Dunia ini hadir lewat kertas, garis, angka, dan cap, bukan lewat ikon perjalanan.
- Jangan memakai `linear`, bounce di layar ujian, atau animasi yang membuat klik menunggu.
- Jangan memakai kartu putih berbayang dengan sudut bulat besar. Itu tampilan bawaan aplikasi try-out yang sengaja ditolak.
