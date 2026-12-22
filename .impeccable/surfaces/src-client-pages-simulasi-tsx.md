---
version: 1
slug: "src-client-pages-simulasi-tsx"
primary_target: "src/client/pages/simulasi.tsx"
related_targets: []
---

Scope: layar simulasi CAT (F1), permukaan pertama. Mode: Operate. Latihan (F2) dan review (F4) memakai layar yang sama dengan panel pembahasan.

Audience/job: satu peserta, 110 soal dalam 100 menit, keyboard, laptop malam dan siang. Harus selalu tahu: soal ke berapa, komponen apa, sisa waktu, mana yang kosong atau ragu, dan apakah jawaban tersinkron.

Constraints: tidak meniru CAT BKN. Muat tanpa gulir di 1366x768. Tidak ada cap di layar ujian. Timer tidak dianimasikan. Bahasa UI biasa, metafora tiket hanya visual.

## Direction contract

THESIS: Satu simulasi adalah satu tiket berisi tiga kupon (TWK, TIU, TKP). Menolak grid tombol nomor bulat biru-hijau di kartu putih yang dipakai semua aplikasi try-out.

OWN-WORLD: Kertas kupon putih di atas stok abu hangat, bar navy maskapai, angka karbon ungu untuk semua angka terisi, merah hanya untuk di bawah ambang dan void, kuning stabilo hanya untuk ragu. Garis rambut 1px, sudut tegak, tepi kiri kupon berperforasi, huruf grotesk semi-condensed kapital pada label.

STORY: Peserta melihat posisinya di antara 110 soal sekilas, menjawab dengan tombol 1–5, menandai ragu, lalu menyelesaikan dengan konfirmasi yang menyebut jumlah kosong.

FIRST VIEWPORT: Bar navy 56–64px di atas (label "Simulasi SKD", komponen aktif, status sinkron, timer besar di kanan). Kiri: kupon soal, baris field berpenggaris (Soal, Komponen, Topik, Sisa kosong) lalu stem 24px dan lima opsi berkunci A–E. Kanan, 460px: tiga kupon bertumpuk berisi grid nomor 15 kolom, kupon aktif bertepi perforasi merah. Navigasi dan "Ragu-ragu" di bawah opsi.

FORM: challenger dari roll, kind challenger, catalogId vernacular-ephemera-jet-age-ticket-wallet, dipilih pemilik di atas kandidat ke-4 yang ditugaskan. seed:0562966b46384879

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Unresolved: urutan kupon bila profil memakai `shuffleQuestions`, bentuk panel nomor di HP (strip stub vs bottom sheet).
