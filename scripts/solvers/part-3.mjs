// Penghitung independen: simulasi langkah demi langkah dengan BigInt (eksak).
function exactDiv(a, b) {
  if (a % b !== 0n) throw new Error(`Pembagian tidak bersih: ${a}/${b}`);
  return a / b;
}

export const solvers = {
  // Simulasi per kilogram: 20 kg pertama rusak, 120 kg berikutnya untung 25%, sisanya rugi 20%.
  "tiu-015": () => {
    const hargaBeli = 10000n;
    let total = 0n;
    for (let kg = 0n; kg < 200n; kg++) {
      if (kg < exactDiv(200n * 10n, 100n)) continue; // rusak
      const terjualUntung = kg < 20n + 120n;
      total += terjualUntung
        ? exactDiv(hargaBeli * 125n, 100n)
        : exactDiv(hargaBeli * 80n, 100n);
    }
    return Number(total);
  },
  // Simulasi tiap tahun: bunga kotor, pajak atas bunga, saldo, setoran setelah tahun 1.
  "tiu-016": () => {
    let saldo = 25000000n;
    for (let tahun = 1; tahun <= 3; tahun++) {
      const bunga = exactDiv(saldo * 10n, 100n);
      const pajak = exactDiv(bunga * 20n, 100n);
      saldo += bunga - pajak;
      if (tahun === 1) saldo += 5000000n;
    }
    return Number(saldo);
  },
};
