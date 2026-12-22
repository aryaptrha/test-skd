# Bank Soal

Sumber soal: **dibuat AI (Claude)** dari riset kisi-kisi, lalu diverifikasi dan direview sebelum dipakai di ujian. Berkas JSON di `content/questions/` adalah sumber utama (di git), di-seed ke D1 oleh skrip setelah validasi lolos.

## Skema soal

```ts
interface Question {
  id: string;                         // "twk-001"
  component: string;                  // id komponen dari profil: "twk", "tiu", "tkp"
  topic: string;                      // slug resmi, lihat DECISIONS.md bagian D
  stem: string;                       // teks soal
  imageUrl?: string;                  // untuk TIU figural
  options: { key: "A"|"B"|"C"|"D"|"E"; text: string; weight?: number }[];
  correct?: "A"|"B"|"C"|"D"|"E";      // TWK dan TIU
  explanation: string;                // pembahasan
  difficulty?: 1 | 2 | 3;
  source: "manual" | "ai";
  status: "draft" | "approved" | "rejected";
  reviewedAt?: number;
  createdAt: number;
}
```

### Aturan validasi

| Komponen | Aturan |
|---|---|
| TWK, TIU | Wajib `correct`. Opsi tidak memiliki `weight` |
| TKP | Wajib `weight` 1–5 di tiap opsi. Tidak ada `correct`. Bobot sebaiknya unik per soal (1,2,3,4,5) |
| Semua | 5 opsi A–E, `explanation` tidak kosong, `topic` dari daftar yang diizinkan |

Daftar `topic` berasal dari kisi-kisi resmi Kepmen PANRB 321/2024 (`DECISIONS.md` bagian D).

### Field tambahan

| Field | Berlaku untuk | Aturan |
|---|---|---|
| `reference` | TWK (wajib) | Sumber, pasal, dan ayat persis. Untuk soal berbasis nilai tanpa pasal, tulis prinsip sumbernya apa adanya. Jangan mengarang nomor pasal |
| `referenceChecked` | TWK (wajib) | `true` hanya bila bunyi sumber primer dibaca dan dicocokkan. Selain itu `false` |
| `stemSvg` | Topik `figural-*` | String SVG gambar soal. Wajib untuk analogi dan serial. Tidak wajib untuk ketidaksamaan (yang dibandingkan ada di opsi) |
| `options[].svg` | Topik `figural-*` (wajib) | SVG tiap opsi. `text` tetap wajib sebagai deskripsi gambar (teks alternatif untuk pembaca layar) dan harus berbeda antar opsi |

Aturan SVG (dicek verifier): diawali `<svg`, punya `viewBox`, maksimum 6000 karakter, tanpa `<script>`, `<style>`, `<image>`, `<foreignObject>`, `<use>`, `<animate>`, atribut `href`, `xlink:`, `on...=`, dan `javascript:`. Pakai `currentColor` supaya terbaca di tema terang dan gelap, dan bedakan bentuk dengan pola isi, bukan warna. Aplikasi tetap harus menanam SVG lewat `<img src="data:...">` atau disanitasi, bukan `innerHTML` mentah.

### Aturan TKP tambahan

- Opsi berbobot 5 tidak boleh sistematis yang terpanjang. Verifier menolak bila lebih dari 35% soal TKP seperti itu. Pada batch pertama, 44 dari 45 soal melanggar ini dan harus direvisi.
- Beda bobot 4 dan 3 harus dapat dijelaskan dengan kriteria yang bisa diperiksa orang lain, bukan selera.

### Status review dan hash isi

`status` dan `reviewedAt` pada contoh skema di atas adalah gambaran logis. Sesuai `DECISIONS.md` butir 6, isi soal ada di git, sedangkan **status review disimpan di D1** dan dikaitkan dengan `id` dan `contentHash` (hash dari stem, opsi, kunci, dan pembahasan). Bila isi soal diedit, hash berubah dan status otomatis kembali ke `draft`. Berkas soal di git yang berstatus `draft` tidak pernah masuk ujian.

### Topik 20 soal TIU yang sudah ada

Sudah dipetakan ke slug resmi: 3 soal `numerik-deret-angka`, 1 soal `numerik-berhitung`, dan 16 soal `numerik-soal-cerita`. Belum ada soal `numerik-perbandingan-kuantitatif`. Verifier masih memakai daftar slug yang ditulis di kodenya dan akan pindah ke profil.

## Aturan khusus TKP

TKP tidak punya satu jawaban benar. Setiap opsi memiliki bobot 1–5 yang mencerminkan seberapa sesuai dengan perilaku ideal ASN (pelayanan, integritas, kerja sama, profesionalisme).

- Pembobotan bersifat subjektif, jadi **review manual wajib** untuk soal TKP buatan AI.
- Pembahasan harus menjelaskan alasan tiap bobot, bukan hanya opsi terbaik.
- Hindari soal TKP di mana opsi berbobot tertinggi bertentangan dengan peraturan.

## Alur impor

1. Siapkan file JSON (array `Question`) atau CSV.
2. Validasi dengan Zod. Baris tidak valid dilaporkan dengan nomor dan alasan.
3. Soal valid masuk sebagai `draft`. Soal `source: "ai"` tidak boleh langsung `approved`.
4. Review di halaman bank soal, lalu ubah ke `approved`.
5. Deteksi duplikat dengan hash dari `stem` yang dinormalisasi.

## Kontrol kualitas soal AI

Risiko utama soal AI: kunci jawaban salah, fakta keliru (terutama TWK), dan pembobotan TKP yang tidak masuk akal.

Checklist review per soal:
- [ ] Kunci jawaban sudah dihitung atau dicek ulang secara independen (TIU numerik wajib dihitung manual).
- [ ] Fakta TWK (pasal UUD 1945, sejarah, Pancasila) sesuai sumber resmi.
- [ ] Hanya ada satu jawaban benar untuk TWK/TIU.
- [ ] Bobot TKP masuk akal dan terjelaskan.
- [ ] Bahasa baku dan tidak ambigu.
- [ ] Bukan salinan soal berhak cipta dari penerbit atau bimbel.

Saran praktik:
- Minta AI menyertakan langkah penyelesaian di `explanation`, lalu verifikasi langkahnya.
- Kerjakan soal TIU numerik dengan kalkulator atau skrip sebagai pembanding.
- Tandai soal yang sering salah dijawab padahal Anda yakin benar, sebagai kandidat kunci keliru.

## Hak cipta

Jangan menyalin soal dari buku, bimbel, atau situs lain ke bank soal. Untuk penggunaan pribadi pun, susun soal sendiri atau minta AI membuat soal orisinal berdasarkan kisi-kisi. Soal bocoran/ujian asli tidak boleh dipakai.

## Target kuantitas

Satu simulasi memakai 30 TWK + 35 TIU + 45 TKP.

| Komponen | Per simulasi | Target 3 simulasi tanpa ulang | Target awal (MVP) |
|---|---:|---:|---:|
| TWK | 30 | 90 | 90 |
| TIU | 35 | 105 | 105 |
| TKP | 45 | 135 | 135 |
| **Total** | **110** | **330** | **330** |

Mulai dari set kecil (mis. 20 soal per komponen) untuk menguji aplikasi, lalu perbesar bertahap.

## Contoh data

```json
{
  "id": "tiu-001",
  "component": "TIU",
  "topic": "numerik",
  "stem": "Jika 3x + 5 = 20, berapakah nilai x?",
  "options": [
    { "key": "A", "text": "3" },
    { "key": "B", "text": "4" },
    { "key": "C", "text": "5" },
    { "key": "D", "text": "6" },
    { "key": "E", "text": "7" }
  ],
  "correct": "C",
  "explanation": "3x = 15, jadi x = 5.",
  "source": "manual",
  "status": "approved",
  "createdAt": 1766275200000
}
```
