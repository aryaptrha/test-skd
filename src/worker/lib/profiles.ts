import { examProfileSchema } from "@shared/domain/schema";
import type { ExamProfile } from "@shared/domain/types";
import bpkCpns2026Umum from "../../../content/profiles/bpk-cpns-2026-umum.json";

// Profil dibaca dari berkas JSON di content/profiles dan divalidasi sekali saat modul dimuat.
// Impor statis (bukan import.meta.glob) agar jalan di Vite, Vitest, dan esbuild milik Wrangler.
// Profil baru: tambahkan satu baris impor dan masukkan ke daftar.
export const profiles: ExamProfile[] = [bpkCpns2026Umum].map((p) => examProfileSchema.parse(p) as ExamProfile);

export function getProfile(id: string): ExamProfile | undefined {
  return profiles.find((p) => p.id === id);
}
