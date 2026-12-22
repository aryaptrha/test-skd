import { createMiddleware } from "hono/factory";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { Env } from "../env";

// JWKS di-cache di modul (batas CPU 10 ms per permintaan di paket gratis).
const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

export function normalizeTeamDomain(raw: string): string {
  const host = raw.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return host.includes(".") ? host : `${host}.cloudflareaccess.com`;
}

export type AccessDecision = "verify" | "bypass" | "deny";

// Fail closed: tanpa konfigurasi Access, hanya bypass eksplisit (dev lokal) yang lolos.
export function accessMode(env: Pick<Env, "ACCESS_TEAM_DOMAIN" | "ACCESS_AUD" | "DEV_BYPASS_ACCESS">): AccessDecision {
  if (env.ACCESS_TEAM_DOMAIN && env.ACCESS_AUD) return "verify";
  if (env.DEV_BYPASS_ACCESS === "1" && !env.ACCESS_TEAM_DOMAIN && !env.ACCESS_AUD) return "bypass";
  return "deny";
}

export const access = createMiddleware<{ Bindings: Env; Variables: { owner: string } }>(async (c, next) => {
  const mode = accessMode(c.env);
  if (mode === "deny") return c.json({ error: "access-not-configured" }, 500);
  if (mode === "bypass") {
    c.set("owner", "dev@local");
    return next();
  }
  const token = c.req.header("Cf-Access-Jwt-Assertion");
  if (!token) return c.json({ error: "unauthorized" }, 401);
  const issuer = `https://${normalizeTeamDomain(c.env.ACCESS_TEAM_DOMAIN!)}`;
  let jwks = jwksCache.get(issuer);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    jwksCache.set(issuer, jwks);
  }
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer, audience: c.env.ACCESS_AUD! });
    c.set("owner", typeof payload.email === "string" ? payload.email : String(payload.sub ?? ""));
  } catch {
    return c.json({ error: "unauthorized" }, 401);
  }
  return next();
});
