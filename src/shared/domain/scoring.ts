import type { AnswerState, ComponentConfig, ComponentResult, ExamProfile, Question, ScoreResult } from "./types";

function maxScore(c: ComponentConfig): number {
  return c.questionCount * (c.scoring.kind === "correct-or-zero" ? c.scoring.points : c.scoring.max);
}

function scoreQuestion(c: ComponentConfig, q: Question, choice: string | undefined): number {
  if (!choice) return 0;
  if (c.scoring.kind === "correct-or-zero") return q.correct === choice ? c.scoring.points : 0;
  return q.options.find((o) => o.key === choice)?.weight ?? 0;
}

/**
 * Hitung skor dari aturan ComponentConfig.scoring. Soal tanpa jawaban bernilai 0.
 * Jawaban untuk id yang tidak ada di `questions` diabaikan. Bila id jawaban dobel, yang terakhir dipakai.
 */
export function scoreAttempt(
  profile: ExamProfile,
  questions: Question[],
  answers: Pick<AnswerState, "questionId" | "choice">[],
): ScoreResult {
  const choiceById = new Map<string, string | undefined>();
  for (const a of answers) choiceById.set(a.questionId, a.choice);

  const perComponent: Record<string, ComponentResult> = {};
  let total = 0;
  let allPassed = true;
  for (const c of profile.components) {
    let score = 0;
    for (const q of questions) {
      if (q.component === c.id) score += scoreQuestion(c, q, choiceById.get(q.id));
    }
    const passed = score >= c.threshold;
    perComponent[c.id] = { score, max: maxScore(c), threshold: c.threshold, passed };
    total += score;
    if (!passed) allPassed = false;
  }
  return {
    perComponent,
    total,
    cumulativeThreshold: profile.cumulativeThreshold,
    passedAll: allPassed && total >= profile.cumulativeThreshold,
  };
}
