import { beforeAll, describe, expect, it, vi } from "vitest";
import { SignJWT, exportJWK, generateKeyPair } from "jose";
import { access, accessMode, normalizeTeamDomain } from "../src/worker/middleware/access";
import { Hono } from "hono";
import type { Env } from "../src/worker/env";

describe("accessMode: fail closed", () => {
  it("tanpa konfigurasi apa pun menolak", () => {
    expect(accessMode({})).toBe("deny");
  });
  it("konfigurasi separuh (tanpa AUD) menolak, bukan bypass", () => {
    expect(accessMode({ ACCESS_TEAM_DOMAIN: "tim.cloudflareaccess.com" })).toBe("deny");
    expect(accessMode({ ACCESS_TEAM_DOMAIN: "tim.cloudflareaccess.com", DEV_BYPASS_ACCESS: "1" })).toBe("deny");
  });
  it("konfigurasi lengkap memverifikasi, walau DEV_BYPASS_ACCESS ikut diset", () => {
    expect(accessMode({ ACCESS_TEAM_DOMAIN: "t", ACCESS_AUD: "aud", DEV_BYPASS_ACCESS: "1" })).toBe("verify");
  });
  it("bypass hanya untuk nilai tepat \"1\" tanpa konfigurasi Access", () => {
    expect(accessMode({ DEV_BYPASS_ACCESS: "1" })).toBe("bypass");
    expect(accessMode({ DEV_BYPASS_ACCESS: "true" })).toBe("deny");
    expect(accessMode({ DEV_BYPASS_ACCESS: "0" })).toBe("deny");
  });
});

describe("normalizeTeamDomain", () => {
  it("menerima nama tim, host, atau URL", () => {
    expect(normalizeTeamDomain("tim")).toBe("tim.cloudflareaccess.com");
    expect(normalizeTeamDomain("tim.cloudflareaccess.com")).toBe("tim.cloudflareaccess.com");
    expect(normalizeTeamDomain("https://tim.cloudflareaccess.com/")).toBe("tim.cloudflareaccess.com");
  });
});

const TEAM = "tim-uji.cloudflareaccess.com";
const AUD = "aud-uji-1234";
const ISS = `https://${TEAM}`;
let signKey: CryptoKey;
let otherKey: CryptoKey;
let fetchCalls = 0;

function makeApp() {
  return new Hono<{ Bindings: Env }>().use("*", access).get("/ping", (c) => c.json({ ok: true }));
}
const env = (extra: Partial<Env> = {}) => ({ ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, ...extra }) as Env;
const sign = (key: CryptoKey, o: { iss?: string; aud?: string; exp?: string | number } = {}) =>
  new SignJWT({ email: "pemilik@example.com" })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(o.iss ?? ISS)
    .setAudience(o.aud ?? AUD)
    .setIssuedAt()
    .setExpirationTime(o.exp ?? "5m")
    .sign(key);

beforeAll(async () => {
  const good = await generateKeyPair("RS256");
  const bad = await generateKeyPair("RS256");
  signKey = good.privateKey;
  otherKey = bad.privateKey;
  const jwk = { ...(await exportJWK(good.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url === `${ISS}/cdn-cgi/access/certs`) {
      fetchCalls++;
      return new Response(JSON.stringify({ keys: [jwk] }), { headers: { "content-type": "application/json" } });
    }
    return new Response("not found", { status: 404 });
  });
});

describe("middleware access: verifikasi JWT Cloudflare Access", () => {
  const call = (token: string | undefined, e: Env = env()) =>
    makeApp().request("/ping", { headers: token ? { "Cf-Access-Jwt-Assertion": token } : {} }, e);

  it("menolak tanpa header (401)", async () => {
    expect((await call(undefined)).status).toBe(401);
  });
  it("menerima token sah", async () => {
    expect((await call(await sign(signKey))).status).toBe(200);
  });
  it("menolak tanda tangan dari kunci lain", async () => {
    expect((await call(await sign(otherKey))).status).toBe(401);
  });
  it("menolak aud salah", async () => {
    expect((await call(await sign(signKey, { aud: "lain" }))).status).toBe(401);
  });
  it("menolak iss salah", async () => {
    expect((await call(await sign(signKey, { iss: "https://lain.cloudflareaccess.com" }))).status).toBe(401);
  });
  it("menolak token kedaluwarsa", async () => {
    const past = Math.floor(Date.now() / 1000) - 3600;
    expect((await call(await sign(signKey, { exp: past }))).status).toBe(401);
  });
  it("menolak token sampah", async () => {
    expect((await call("bukan.jwt.sama-sekali")).status).toBe(401);
  });
  it("JWKS di-cache di modul: banyak permintaan, satu fetch", async () => {
    for (let i = 0; i < 5; i++) await call(await sign(signKey));
    expect(fetchCalls).toBeLessThanOrEqual(1);
  });
  it("produksi tanpa konfigurasi menolak (500, fail closed), walau ada token", async () => {
    const r = await call(await sign(signKey), {} as Env);
    expect(r.status).toBe(500);
  });
  it("bypass dev meloloskan tanpa token", async () => {
    expect((await call(undefined, { DEV_BYPASS_ACCESS: "1" } as Env)).status).toBe(200);
  });
});
