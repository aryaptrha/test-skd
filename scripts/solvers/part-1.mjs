export const solvers = {
  // Simulasi hari demi hari dalam satuan "pekerja-hari" (bilangan bulat).
  "tiu-011": () => {
    const done20 = 24 * 20; // 1/4 pekerjaan => total 4 kali lipat
    const total = done20 * 4;
    for (let k = 0; k <= 200; k++) {
      let done = done20;
      for (let day = 21; day <= 60; day++) done += 24 + k;
      if (done >= total) return k;
    }
    throw new Error("tidak ada solusi");
  },
  // Simulasi menit demi menit volume air di bak.
  "tiu-012": () => {
    const cap = 1400;
    let v = 0;
    for (let m = 1; m <= 10000; m++) {
      let rate = 30; // A
      if (m <= 22) rate += 20; // B terbuka sampai menit ke-22
      if (m > 12) rate -= 15; // C dibuka setelah menit ke-12
      v += rate;
      if (v >= cap) {
        if (v !== cap) throw new Error("tidak tepat penuh");
        return m;
      }
    }
    throw new Error("tidak pernah penuh");
  },
};
