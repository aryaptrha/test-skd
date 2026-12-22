// Penghitung independen untuk part-5 (tiu-019, tiu-020).
// Metode berbeda dari pembahasan:
// - tiu-019: menghitung nilai N yang sebenarnya dengan BigInt, lalu mengambil N mod 100.
// - tiu-020: membangkitkan barisan suku demi suku dengan simulasi, tanpa rumus suku ke-n.

export const solvers = {
  "tiu-019": () => {
    const n = 7n ** 2026n + 3n ** 2026n;
    return Number(n % 100n);
  },
  "tiu-020": () => {
    // Bangkitkan 16 suku: suku ganjil dikali 2 (mulai 3), suku genap ditambah 3 (mulai 1).
    const seq = [];
    let ganjil = 3;
    let genap = 1;
    for (let i = 1; i <= 16; i++) {
      if (i % 2 === 1) {
        seq.push(ganjil);
        ganjil *= 2;
      } else {
        seq.push(genap);
        genap += 3;
      }
    }
    // Cek terhadap 10 suku yang diberikan.
    const diberikan = [3, 1, 6, 4, 12, 7, 24, 10, 48, 13];
    if (diberikan.some((v, i) => v !== seq[i])) throw new Error("pola tidak cocok dengan suku yang diberikan");
    return seq.slice(10, 16).reduce((a, b) => a + b, 0);
  },
};
