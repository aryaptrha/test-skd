import { describe, expect, it } from "vitest";

describe("reveal dan jalur profil (kontrak klien dan Worker)", () => {
  it("rute profil memakai bentuk jamak yang dipanggil klien", async () => {
    const { readFileSync } = await import("node:fs");
    const worker = readFileSync("src/worker/index.ts", "utf8");
    const client = readFileSync("src/client/lib/api.ts", "utf8");
    expect(worker).toContain('.get("/profiles/:id"');
    expect(client).toContain("/api/profiles/${id}");
    expect(client).not.toContain("/api/profile/");
  });
  it("reveal hanya untuk mode latihan", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/worker/routes/attempts.ts", "utf8");
    expect(src).toMatch(/row\.mode !== "latihan"\) return c\.json\(\{ error: "reveal-not-allowed" \}, 403\)/);
  });
});
