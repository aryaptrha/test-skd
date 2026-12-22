# Riset SKD

Riset dilakukan dua putaran (pencarian langsung, lalu 4 subagent paralel). Alat pencarian web tidak berfungsi di sesi ini, jadi hasilnya berasal dari fetch halaman. PDF Kepmen resmi di situs BKN berupa hasil pindai tanpa lapisan teks, sehingga **angka di dalamnya belum pernah terbaca langsung**.

Legenda status:
- ✅ **Terverifikasi**: dibaca dari sumber resmi.
- ⚠️ **Sekunder**: dari situs bimbel/Wikipedia/repo komunitas, bukan dokumen resmi.
- ❌ **Tidak ditemukan**.

## 0. Dokumen resmi BPK TA 2026 (sumber utama)

Dua PDF dari Portal Informasi Rekrutmen ASN disimpan di `docs/` dan dibaca langsung (teks dan gambar halaman):

- Pengumuman Nomor 01/B/S.Peng/SETJEN/KPG.02.01/11/2026 (27 November 2026), pengadaan CPNS pelaksana BPK TA 2026.
- Pengumuman Nomor 02/B/S.Peng/SETJEN/KPG.02.01/12/2026 (2 Desember 2026), kualifikasi pendidikan yang bersesuaian.

| Fakta | Status | Catatan |
|---|---|---|
| Dasar: Kepmen PANRB 641/2026 (kebutuhan BPK) dan 674/2026 (mekanisme seleksi dan ambang batas SKD TA 2026) | ✅ | Keberadaan dan judul disebut dalam pengumuman. **Isi Kepmen sendiri belum dibaca** |
| 952 formasi, 14 jabatan. JF Pemeriksa Ahli Pertama 570 (564 umum, 6 Putra/Putri Papua) | ✅ | Tidak ada jabatan "Ahli Utama" di dokumen ini |
| Ambang batas SKD kebutuhan **umum**: TWK 65, TIU 80, TKP 166, kumulatif 311 | ✅ | Pengumuman 01, halaman 5 |
| Ambang batas Putra/Putri Papua dan Disabilitas: TIU 60, kumulatif 286 | ✅ | Sel TWK dan TKP kosong di tabel BPK. Kepmen 321/2024 (Diktum KEENAM BELAS) menegaskan hanya dua syarat: kumulatif 286 dan TIU 60, tanpa ambang TWK dan TKP. Tidak relevan untuk kebutuhan umum |
| SKD memakai CAT, terdiri atas TKP, TIU, TWK | ✅ | Jumlah soal, durasi, dan skor per soal **tidak disebut** di dokumen ini |
| SKB hanya diikuti maksimal 3× kebutuhan, urut peringkat SKD | ✅ | |
| SKB tahap 1: CAT (Tes Kemampuan Umum dan Tes Kemampuan Khusus) | ✅ | |
| SKB Tambahan: Psikologi Lanjutan (≥51, menggugurkan), Psikiatri (≥51, menggugurkan), Wawancara Pengguna (tidak menggugurkan) | ✅ | |
| Bobot akhir: SKD 40%, SKB 60% (SKB CAT 50%; SKB Tambahan 50% dengan Psikologi 25%, Psikiatri 15%, Wawancara 10%) | ✅ | Persentase rincian dibaca sebagai bagian dari SKB (25+15+10 = 50). Itu tafsiran, belum dikonfirmasi |
| Jadwal tentatif (Surat Kepala BKN 7758/B-KS.04.01/SD/K/2026): SKD 2–21 Februari 2027, hasil SKD 1–7 Maret, SKB CAT 30 Maret–6 April | ✅ | Tentatif, bisa berubah |
| Pendaftaran semula s.d. 21 Desember 2026 (PDF), diperpanjang s.d. 27 Desember 2026 (portal) | ✅ | Dikonfirmasi pemilik dan BKN |
| Usia pelamar 18–35 tahun pada saat mendaftar, satu pelamar hanya satu jabatan di satu instansi | ✅ | |
| Jabatan target | ✅ | JF Pemeriksa **Ahli Pertama** (dikonfirmasi pemilik; sebutan awal "Ahli Utama" keliru) |

**Acuan 2027:** dokumen ini berlaku untuk TA 2026 dan jadwalnya jatuh pada Februari 2027. Untuk seleksi tahun-tahun berikutnya, angka ini hanya patokan. Profil ujian tetap berupa konfigurasi sehingga mudah diganti.

## 0b. Kepmen PANRB 321/2024 (dibaca langsung)

PDF di situs BKN berupa hasil pindai tanpa lapisan teks, jadi halamannya dirender menjadi gambar lalu dibaca satu per satu (8 halaman). Kepmen 320/2024 (13 halaman) juga dibaca penuh.

| Fakta (TA 2024) | Status | Lokasi |
|---|---|---|
| Kisi-kisi TWK: nasionalisme, integritas, bela negara, pilar negara, bahasa negara | ✅ | 321/2024, Diktum KEDUA a |
| Kisi-kisi TIU: verbal (analogi, silogisme, analitis), numerik (berhitung, deret angka, perbandingan kuantitatif, soal cerita), figural (analogi, ketidaksamaan, serial) | ✅ | Diktum KEDUA b |
| Kisi-kisi TKP: pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti radikalisme | ✅ | Diktum KEDUA c |
| Durasi 100 menit. 130 menit bagi disabilitas sensorik netra | ✅ | Diktum KETIGA sampai KELIMA |
| 110 soal: TWK 30, TIU 35, TKP 45 | ✅ | Diktum KEENAM |
| TWK dan TIU: benar 5, salah atau kosong 0. TKP: 1 sampai 5, kosong 0 | ✅ | Diktum KETUJUH |
| Maksimum 150, 175, 225, total 550 | ✅ | Diktum KEDELAPAN |
| Nilai SKD berlaku untuk satu periode berikutnya | ✅ | Diktum KESEMBILAN dan KESEPULUH |
| Ambang batas umum 65, 80, 166 | ✅ | Diktum KEDUA BELAS |
| Cumlaude dan Diaspora: kumulatif 311 dan TIU 85. Disabilitas, Papua, Daerah Tertinggal: kumulatif 286 dan TIU 60 | ✅ | Diktum KELIMA BELAS dan KEENAM BELAS |
| Kepmen 320/2024 memuat mekanisme dan kebutuhan khusus, **bukan** jumlah soal atau durasi | ✅ | Dibaca penuh |

Hal yang tetap tidak ada di kedua dokumen: aturan bobot TKP per soal, aturan peringkat saat nilai seri, dan perilaku antarmuka CAT.

**Batasan:** semua ini berlaku untuk TA 2024. Kepmen 674/2026 (TA 2026) belum terbaca. Ambang batas BPK 2026 sama dengan 2024, sehingga format kemungkinan sama.

## 1. Dasar hukum

| Fakta | Status | Sumber |
|---|---|---|
| Kepmen PANRB 321/2024 memuat nilai ambang batas SKD pengadaan PNS 2024 | ✅ (judul/keberadaan) | [halaman BKN](https://www.bkn.go.id/regulasi/keputusan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-republik-indonesia-nomor-321-tahun-2024/), [PDF](https://www.bkn.go.id/storage/2024/08/2024kepmenpanrb321-Nilai-Ambang-Batas.pdf) |
| Kepmen PANRB 320/2024 tentang mekanisme seleksi 2024 | ✅ (judul) | [PDF](https://www.bkn.go.id/storage/2024/08/2024kepmenpanrb320-Mekanisme-Pengadaan.pdf) |
| Kepmen PANRB 651/2023 adalah ambang batas SKD 2023 | ✅ (judul) | [PDF](https://www.bkn.go.id/storage/2023/09/2023kepmenpanrb651.pdf) |
| SKD CPNS 2024 diatur Kepmen 321/2024 dan Peraturan BKN 5/2024 (CAT); hanya peringkat sampai 3× formasi lanjut ke SKB | ✅ | [siaran pers BKN](https://www.bkn.go.id/3-juta-pelamar-cpns-2024-berkompetisi-di-tahap-skd/) |
| Hasil SKD berlaku untuk satu periode seleksi berikutnya; jika ikut SKD lagi, nilai lama tidak berlaku | ✅ | [BKN](https://www.bkn.go.id/hasil-skd-cpns-dapat-digunakan-pada-1-satu-periode-berikutnya/) |
| Kepmen 674/2026 (mekanisme dan ambang batas SKD TA 2026) | ✅ keberadaan (dikutip pengumuman BPK 01/2026). Isi dokumennya belum dibuka | [jdih.menpan.go.id](https://jdih.menpan.go.id) |
| Kepmen ambang batas 2025 | ❌ tidak ada di arsip BKN (belum tentu tidak ada) | |

## 2. Format dan penilaian (CPNS)

Baris di bagian ini awalnya ⚠️ sekunder, lalu **dikonfirmasi dari Kepmen PANRB 321/2024** (lihat bagian 0b). Berlaku untuk TA 2024. Kepmen 674/2026 belum terbaca.

| Komponen | Soal | Skor | Maks |
|---|---:|---|---:|
| TWK | 30 | Benar 5, salah/kosong 0 | 150 |
| TIU | 35 | Benar 5, salah/kosong 0 | 175 |
| TKP | 45 | Opsi bernilai 1–5, kosong 0 | 225 |
| **Total** | **110** | | **550** |

- Durasi: 100 menit (⚠️ sekunder: 130 menit untuk disabilitas netra).
- Peserta harus memenuhi ketiga ambang batas; diurutkan menurut nilai SKD.
- Pembanding saat nilai seri: ❌ tidak ditemukan. Dugaan sebelumnya (TKP → TIU → TWK) **tidak terverifikasi**, jangan diimplementasikan sebagai fakta.

## 3. Ambang batas

| Formasi | TWK | TIU | TKP | Status |
|---|---:|---:|---:|---|
| Umum, CPNS 2024 | 65 | 80 | 166 | ⚠️ sekunder (total 311) |
| **Umum, BPK TA 2026** | 65 | 80 | 166 | ✅ Pengumuman BPK 01/2026 (kumulatif 311) |
| Putra/Putri Papua dan Disabilitas, BPK TA 2026 | kosong | 60 | kosong | ✅ TIU 60, kumulatif 286. Sel TWK/TKP kosong di tabel |
| Khusus lain (cumlaude, diaspora, olahragawan) | | | | ❌ tidak diperoleh |
| 2025 | | | | ❌ belum diverifikasi |

Angka 65/80/166 dikaitkan dengan Kepmen 321/2024 dan dipakai di repo komunitas sebagai acuan 2021–2024. Perlu dicek apakah berubah di Kepmen 2026.

## 4. Sekolah kedinasan

| Fakta | Status | Sumber |
|---|---|---|
| SKD 2026: 22 September–7 Oktober 2026, CAT BKN di 36 lokasi | ✅ | [BKN](https://www.bkn.go.id/siapkan-36-titik-lokasi-di-seluruh-indonesia-kepala-bkn-pastikan-seleksi-sekolah-kedinasan-transparan-menjangkau-peserta/) |
| Tahapan: administrasi → SKD → seleksi lanjutan, sistem gugur; satu pendaftar hanya satu sekolah | ✅ | [BKN jadwal 2026](https://www.bkn.go.id/kepala-bkn-pantau-jadwalnya-pendaftaran-seleksi-sekolah-kedinasan-tahun-2026-dimulai-18-agustus/), [STIS](https://spmb.stis.ac.id/site/pendaftaranId) |
| Kuota 2025: 3.252 formasi, 7 instansi | ✅ | [BKN](https://www.bkn.go.id/pendaftaran-sekolah-kedinasan-dibuka-mulai-29-juni-2025-untuk-3-252-formasi/) |
| Jumlah soal, durasi, skor, ambang batas SKD kedinasan | ❌ tidak ditemukan | |
| Apakah format sama dengan CPNS | ❌ tidak diketahui | |

**Konsekuensi:** profil kedinasan belum bisa dibuat. Jangan menyalin angka CPNS ke profil kedinasan.

## 5. Kisi-kisi

✅ Terverifikasi dari Kepmen PANRB 321/2024, Diktum KEDUA (bagian 0b). Daftar di bawah dari Wikipedia hanya ringkasan. Daftar topik lengkap yang dipakai proyek ada di `DECISIONS.md` bagian D.

- **TWK:** nasionalisme, integritas, bela negara, pilar negara, bahasa negara.
- **TIU:** verbal, numerik, figural.
- **TKP:** pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, antiradikalisme.

Bobot TKP 1–5 per opsi dan apakah ada opsi berbobot sama: ❌ tidak terverifikasi.

## 6. Antarmuka CAT BKN

❌ **Seluruh perilaku antarmuka tidak terverifikasi.** Daftar di bawah berasal dari pengetahuan umum dan fitur yang dipakai proyek sejenis, bukan dari sumber resmi.

Yang ✅ terverifikasi dari portal resmi:
- [cat.bkn.go.id/simulasi](https://cat.bkn.go.id/simulasi) adalah halaman login (nama pengguna/surel, kata sandi, captcha) dengan tombol "DAFTAR SIMULASI". Tampilan ujian hanya terlihat setelah mendaftar.
- Aktivitas peserta per soal tercatat; nilai langsung muncul setelah ujian selesai (cat.bkn.go.id).
- BKN pernah menyediakan Simulasi CAT BKN gratis di Livin' Fest by Mandiri, 20/10/2025 ([BKN](https://www.bkn.go.id/edukasi-calon-asn-di-livin-fest-by-mandiri-bkn-hadirkan-simulasi-cat-bkn-demo-penilaian-kompetensi-asn-gratis/)).

Asumsi desain (harus dicek ke simulasi resmi): timer selalu tampil; panel nomor dengan status belum/sudah/ragu-ragu; navigasi bebas antar soal; opsi A–E; tombol ragu-ragu; otomatis selesai saat waktu habis.

## 7. Proyek sejenis

| Proyek | Catatan |
|---|---|
| [RUANG ASN](https://github.com/karirflow-id/ruang-asn) | React + Vite, statis, riwayat di LocalStorage. Paling dekat dengan rencana kita. Mengimpor soal dari PDF/ZIP (risiko hak cipta) |
| [JalurASN](https://github.com/RokiFauziErenJaegar/jalurasn) (MIT) | Next.js 15, Prisma, 1.100 soal. Skrip `check:soal`, topik terlemah, persentil. Soal ditulis sendiri |
| [Belajar CPNS](https://github.com/chndrwali/belajar-cpns) (MIT) | Next.js 16, tryout 110 soal, draf jawaban dan sisa waktu disimpan lokal |
| [IDCPNS](https://idcpns.com) | Komersial. Simulasi gratis; ranking, grafik per subtes, dan pembahasan berbayar |

Pola yang layak diadopsi: validator bank soal saat build, autosave dengan timer berbasis timestamp akhir, ekspor/impor riwayat, soal ditulis sendiri.

Keluhan pengguna terhadap aplikasi tryout: ❌ tidak ditemukan (ulasan Play Store tidak bisa dimuat). Jangan dianggap fakta.

## 8. Yang harus dilakukan manual

Alat kami tidak bisa menjangkau ini. Butuh Anda:

1. (Opsional, 2024) Buka PDF [Kepmen 321/2024](https://www.bkn.go.id/storage/2024/08/2024kepmenpanrb321-Nilai-Ambang-Batas.pdf) sebagai pembanding.
2. Ambil Kepmen 674/2026 dari [jdih.menpan.go.id](https://jdih.menpan.go.id/dokumen-hukum). Ambang batas sudah ✅ dari pengumuman BPK, tetapi Kepmen ini yang kemungkinan memuat **jumlah soal, durasi, dan skor TKP**, yang belum ada di sumber primer mana pun. Ini sisa verifikasi yang paling penting.
3. Buka `https://sscasn.bkn.go.id/buku-petunjuk` di browser (halaman dimuat dinamis), simpan isinya.
4. Daftar dan jalankan [simulasi resmi](https://cat.bkn.go.id/simulasi), lalu catat/screenshot tampilan dan perilaku ujian.
5. Untuk kedinasan: cek pengumuman resmi tiap sekolah (STIS, PKN STAN, IPDN, STIN, STMKG) atau tanya helpdesk BKN (helpdesk.casn@bkn.go.id).

## Referensi utama

- Portal CAT BKN: <https://cat.bkn.go.id/>
- Portal pendaftaran: <https://sscasn.bkn.go.id/>
- JDIH PANRB: <https://jdih.menpan.go.id/>
- Regulasi BKN: <https://www.bkn.go.id/regulasi-categories/keputusan-menteri/>
