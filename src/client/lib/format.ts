import type { ExamProfile } from "@shared/domain/types";

/** "verbal-analogi" -> "Verbal analogi", "tik" -> "TIK" */
export function humanizeTopic(slug: string): string {
  if (slug.length <= 3) return slug.toUpperCase();
  const s = slug.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function componentCode(id: string): string {
  return id.toUpperCase();
}

const SOURCE_LABEL: Record<string, string> = {
  "kepmen-321-2024": "Format TA 2024",
};

/** Label sumber untuk angka profil. Tidak disembunyikan bila belum terverifikasi. */
export function sourceLabel(profile: Pick<ExamProfile, "formatSource" | "verified2026">): string {
  const base = SOURCE_LABEL[profile.formatSource] ?? `Format ${profile.formatSource}`;
  return profile.verified2026 ? `${base}, terverifikasi untuk 2026` : `${base}, belum terverifikasi untuk 2026`;
}

export function scoringLabel(profile: ExamProfile, componentId: string): string {
  const c = profile.components.find((x) => x.id === componentId);
  if (!c) return "";
  return c.scoring.kind === "correct-or-zero"
    ? `Benar ${c.scoring.points} poin, salah atau kosong 0`
    : `Tiap opsi bernilai ${c.scoring.min} sampai ${c.scoring.max}, kosong 0`;
}

export function maxScore(profile: ExamProfile, componentId: string): number {
  const c = profile.components.find((x) => x.id === componentId);
  if (!c) return 0;
  return c.scoring.kind === "correct-or-zero" ? c.questionCount * c.scoring.points : c.questionCount * c.scoring.max;
}
