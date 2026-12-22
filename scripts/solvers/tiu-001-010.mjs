// Penghitung independen untuk tiu-001 sampai tiu-010.
// Tiap fungsi menghitung ulang jawaban dengan metode BERBEDA dari pembahasan
// (brute force, simulasi, atau aritmetika bilangan bulat).
export const solvers = {
  "tiu-001": () => {
    // Bangkitkan deret dengan aturan a' = 2a + 1 dan cek cocok dengan 5 suku yang diberikan.
    const seq = [3];
    while (seq.length < 6) seq.push(seq[seq.length - 1] * 2 + 1);
    const given = [3, 7, 15, 31, 63];
    if (given.some((v, i) => v !== seq[i])) throw new Error("aturan deret tidak cocok dengan suku yang diberikan");
    // Aturan alternatif 2^(n+1) - 1 harus memberi hasil yang sama.
    if (2 ** 7 - 1 !== seq[5]) throw new Error("aturan alternatif berbeda hasil");
    return seq[5];
  },
  "tiu-002": () => (800000 * 75 * 90) / (100 * 100), // aritmetika bilangan bulat
  "tiu-003": () => {
    const jarak = 240;
    const waktu = jarak / 60 + jarak / 40;
    return (2 * jarak) / waktu;
  },
  "tiu-004": () => {
    // Brute force: umur anak 1..100 sehingga rasio 5:2 dan selisih 27.
    const hasil = [];
    for (let anak = 1; anak <= 100; anak++) {
      if ((anak * 5) % 2 !== 0) continue;
      const ayah = (anak * 5) / 2;
      if (ayah - anak === 27) hasil.push(ayah);
    }
    if (hasil.length !== 1) throw new Error("solusi tidak tunggal: " + hasil);
    return hasil[0];
  },
  "tiu-005": () => {
    // Satuan: total pekerjaan = 30 unit. Andi 3 unit/hari, Budi 2 unit/hari.
    const total = 30;
    const sisa = total - 3 * (3 + 2);
    return sisa / 2;
  },
  "tiu-006": () => {
    // Simulasi tiap detik 1..900.
    let n = 0;
    for (let t = 1; t <= 900; t++) if (t % 12 === 0 && t % 18 === 0 && t % 30 === 0) n++;
    return n;
  },
  "tiu-007": () => {
    // Brute force kelipatan 500 sampai 20.000 untuk pensil dan buku.
    const hasil = [];
    for (let p = 500; p <= 20000; p += 500)
      for (let b = 500; b <= 20000; b += 500)
        if (3 * p + 2 * b === 19000 && 2 * p + 3 * b === 21000) hasil.push(p + b);
    if (hasil.length !== 1) throw new Error("solusi tidak tunggal: " + hasil);
    return hasil[0];
  },
  "tiu-008": () => {
    let s = 0;
    for (let i = 0; i < 20; i++) s += 5 + 4 * i; // jumlahkan suku demi suku
    return s;
  },
  "tiu-009": () => 5000000 + (5000000 * 8 * 9) / (100 * 12), // bilangan bulat, bulan langsung
  "tiu-010": () => ((40 * 25) / 100 + 10) / (40 + 10) * 100,
};
