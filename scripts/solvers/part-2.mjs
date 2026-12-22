export const solvers = {
  "tiu-013": () => {
    const letters = "SEMARANG".split("");
    const vowels = new Set(["A", "E"]);
    const seen = new Set();
    const used = new Array(letters.length).fill(false);
    const cur = [];
    const rec = () => {
      if (cur.length === letters.length) { seen.add(cur.join("")); return; }
      for (let i = 0; i < letters.length; i++) {
        if (used[i]) continue;
        used[i] = true; cur.push(letters[i]);
        rec();
        cur.pop(); used[i] = false;
      }
    };
    rec();
    let ok = 0;
    for (const s of seen) {
      let bad = false;
      for (let i = 0; i + 1 < s.length; i++) if (vowels.has(s[i]) && vowels.has(s[i + 1])) { bad = true; break; }
      if (!bad) ok++;
    }
    return ok;
  },
  "tiu-014": () => {
    const balls = [..."MMMMBBBHHH"];
    let total = 0, fav = 0;
    for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) for (let k = j + 1; k < 10; k++) {
      total++;
      const c = {};
      for (const x of [balls[i], balls[j], balls[k]]) c[x] = (c[x] || 0) + 1;
      if (Object.values(c).includes(2)) fav++;
    }
    return (fav * 100) / total;
  },
};
