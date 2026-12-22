// Logika murni sisi server (tanpa D1/Hono) agar mudah diuji.
import type { ExamQuestion, Question } from "@shared/domain/types";

export const ANSWER_GRACE_MS = 5000;

/** Jawaban masih diterima sampai endsAt + toleransi. */
export function isAnswerWindowOpen(endsAt: number, now: number, graceMs = ANSWER_GRACE_MS): boolean {
  return now <= endsAt + graceMs;
}

/** Percobaan harus difinalisasi otomatis bila waktu habis. */
export function isExpired(endsAt: number, now: number): boolean {
  return now >= endsAt;
}

/** Durasi latihan: sebanding dengan jumlah soal terhadap total ujian penuh (minimal 1 menit). */
export function practiceDurationMs(durationMinutes: number, totalQuestions: number, count: number): number {
  const minutes = Math.max(1, Math.ceil((durationMinutes * count) / Math.max(1, totalQuestions)));
  return minutes * 60_000;
}

/** Bentuk soal untuk klien saat ujian: TANPA correct, weight, explanation, reference. */
export function toExamQuestion(q: Question): ExamQuestion {
  const out: ExamQuestion = {
    id: q.id,
    component: q.component,
    topic: q.topic,
    stem: q.stem,
    options: q.options.map((o) => (o.svg !== undefined ? { key: o.key, text: o.text, svg: o.svg } : { key: o.key, text: o.text })),
  };
  if (q.stemSvg !== undefined) out.stemSvg = q.stemSvg;
  return out;
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Urutkan soal sesuai urutan id percobaan; id yang hilang dilewati. */
export function orderByIds<T extends { id: string }>(ids: string[], items: T[]): T[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  return ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
}
