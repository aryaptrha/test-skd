// Penghitung independen: simulasi per menit dengan bilangan bulat.
export const solvers = {
  // Posisi dalam satuan km/60 (jadi 40 km/jam = 40 satuan per menit).
  "tiu-017": () => {
    const D = 280 * 60, vMotor = 40, vMobil = 60, jeda = 90; // menit
    const hasil = [];
    for (let t = 0; t <= 2000; t++) {
      const motor = vMotor * t;
      const mobil = t > jeda ? vMobil * (t - jeda) : 0;
      if (motor + mobil >= D) { if (motor + mobil !== D) throw new Error("tidak tepat"); hasil.push(t - jeda); break; }
    }
    if (hasil.length !== 1) throw new Error("tidak tunggal");
    return hasil[0];
  },
  // Cari kecepatan perahu v dan arus c bulat, lalu simulasikan rakit hanyut per menit.
  "tiu-018": () => {
    const sol = [];
    for (let v = 1; v <= 60; v++) for (let c = 1; c < v; c++) {
      if ((v + c) * 3 === 48 && (v - c) * 4 === 48) sol.push([v, c]);
    }
    if (sol.length !== 1) throw new Error("tidak tunggal");
    const c = sol[0][1];
    let pos = 0, menit = 0; // pos dalam km/60
    while (pos < 56 * 60) { pos += c; menit++; }
    if (pos !== 56 * 60 || menit % 60) throw new Error("tidak bersih");
    return menit / 60;
  },
};
