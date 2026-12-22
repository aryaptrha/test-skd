// SVG soal dirender lewat <img src="data:...">, tidak pernah innerHTML. Di dalam <img>, currentColor selalu hitam,
// jadi diganti dengan warna teks tema yang sedang aktif.
export const INK = { light: "#101B36", dark: "#E9E6DD" } as const;

export function svgSrc(svg: string, theme: "light" | "dark" = "light"): string {
  const colored = svg.replace(/currentColor/gi, INK[theme]);
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(colored);
}
