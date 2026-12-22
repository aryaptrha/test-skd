export interface Env {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN?: string; // mis. "tim.cloudflareaccess.com"
  ACCESS_AUD?: string;
  DEV_BYPASS_ACCESS?: string; // "1" hanya di .dev.vars lokal
}
