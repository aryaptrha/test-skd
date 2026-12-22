import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, sql } from "drizzle-orm";
import { scoreAttempt, selectPractice, selectQuestions } from "@shared/domain";
import type { AnswerState, Attempt, ExamProfile, OptionKey, Question } from "@shared/domain/types";
import type { Env } from "../env";
import * as s from "../db/schema";
import { getDb, loadQuestionsByIds, type Db } from "../db/repo";
import { getProfile } from "../lib/profiles";
import { isAnswerWindowOpen, isExpired, orderByIds, practiceDurationMs, toExamQuestion } from "../lib/exam";

const OPTION = z.enum(["A", "B", "C", "D", "E"]);

const createBody = z.discriminatedUnion("mode", [
  z.object({ profileId: z.string().min(1), mode: z.literal("simulasi") }),
  z.object({
    profileId: z.string().min(1),
    mode: z.literal("latihan"),
    component: z.string().min(1),
    topic: z.string().min(1).optional(),
    count: z.number().int().min(1).max(200),
  }),
]);

const answersBody = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        choice: OPTION.nullish(),
        flagged: z.boolean(),
        timeSpentMs: z.number().int().min(0).max(24 * 3600_000),
        updatedAt: z.number().int().min(0),
      }),
    )
    .min(1)
    .max(200),
});

type Row = typeof s.attempts.$inferSelect;

function toAttempt(r: Row): Attempt {
  const a: Attempt = {
    id: r.id,
    profileId: r.profileId,
    mode: r.mode,
    status: r.status,
    startedAt: r.startedAt,
    endsAt: r.endsAt,
    questionIds: r.questionIds,
  };
  if (r.finishedAt != null) a.finishedAt = r.finishedAt;
  if (r.result) a.result = r.result;
  return a;
}

async function loadAnswers(db: Db, attemptId: string) {
  return db.select().from(s.attemptAnswers).where(eq(s.attemptAnswers.attemptId, attemptId));
}

function toAnswerState(r: typeof s.attemptAnswers.$inferSelect): AnswerState {
  const a: AnswerState = { questionId: r.questionId, flagged: r.flagged, timeSpentMs: r.timeSpentMs, updatedAt: r.updatedAt };
  if (r.choice) a.choice = r.choice as OptionKey;
  return a;
}

/** Hitung skor dan simpan; idempotent (hanya percobaan in_progress yang diubah). */
async function finalize(db: Db, row: Row, finishedAt: number): Promise<Row> {
  if (row.status === "finished") return row;
  const profile = getProfile(row.profileId);
  if (!profile) throw new Error(`profil ${row.profileId} tidak ditemukan`);
  const stored = await loadQuestionsByIds(db, row.questionIds);
  const questions = orderByIds(row.questionIds, stored.map((x) => ({ id: x.question.id, ...x })));
  const answers = (await loadAnswers(db, row.id)).map(toAnswerState);
  const result = scoreAttempt(profile, questions.map((x) => x.question), answers);
  await db
    .update(s.attempts)
    .set({ status: "finished", finishedAt, result })
    .where(and(eq(s.attempts.id, row.id), eq(s.attempts.status, "in_progress")));
  const [fresh] = await db.select().from(s.attempts).where(eq(s.attempts.id, row.id));
  return fresh!;
}

export const attemptRoutes = new Hono<{ Bindings: Env }>()
  .post("/", zValidator("json", createBody), async (c) => {
    const body = c.req.valid("json");
    const profile: ExamProfile | undefined = getProfile(body.profileId);
    if (!profile) return c.json({ error: "profile-not-found" }, 404);
    const db = getDb(c.env.DB);
    const now = Date.now();

    const rows = await db.select().from(s.questions).where(eq(s.questions.reviewStatus, "approved"));
    const pool: Question[] = rows.map((r) => ({ ...r.data, status: "approved" as const }));
    const seen = await db
      .select({ id: s.attemptAnswers.questionId, n: sql<number>`count(*)` })
      .from(s.attemptAnswers)
      .groupBy(s.attemptAnswers.questionId);
    const history = new Map(seen.map((r) => [r.id, Number(r.n)]));

    let ids: string[];
    let endsAt: number;
    if (body.mode === "simulasi") {
      const sel = selectQuestions(profile, pool, history);
      if (!sel.ok) return c.json({ error: "insufficient-questions", shortfall: sel.shortfall }, 409);
      ids = sel.ids;
      endsAt = now + profile.durationMinutes * 60_000;
    } else {
      const cfg = profile.components.find((k) => k.id === body.component);
      if (!cfg) return c.json({ error: "component-not-found" }, 400);
      if (body.topic && !cfg.topics.includes(body.topic)) return c.json({ error: "topic-not-found" }, 400);
      const sel = selectPractice(profile, pool, history, { component: body.component, topic: body.topic, count: body.count });
      if (!sel.ok) return c.json({ error: "insufficient-questions", shortfall: sel.shortfall }, 409);
      ids = sel.ids;
      const total = profile.components.reduce((n, k) => n + k.questionCount, 0);
      endsAt = now + practiceDurationMs(profile.durationMinutes, total, body.count);
    }

    const id = crypto.randomUUID();
    await db.insert(s.attempts).values({
      id, profileId: profile.id, mode: body.mode, status: "in_progress", startedAt: now, endsAt, questionIds: ids,
    });
    const byId = new Map(pool.map((q) => [q.id, q]));
    const attempt: Attempt = { id, profileId: profile.id, mode: body.mode, status: "in_progress", startedAt: now, endsAt, questionIds: ids };
    return c.json({ attempt, serverNow: now, questions: ids.map((i) => toExamQuestion(byId.get(i)!)), answers: [] as AnswerState[] }, 201);
  })

  .get("/", async (c) => {
    const db = getDb(c.env.DB);
    const rows = await db.select().from(s.attempts).orderBy(desc(s.attempts.startedAt)).limit(200);
    const now = Date.now();
    // Percobaan kedaluwarsa difinalisasi saat dilihat, supaya riwayat selalu punya hasil.
    const out: Attempt[] = [];
    for (const r of rows) out.push(toAttempt(r.status === "in_progress" && isExpired(r.endsAt, now) ? await finalize(db, r, r.endsAt) : r));
    return c.json({ attempts: out, serverNow: now });
  })

  .get("/:id", async (c) => {
    const db = getDb(c.env.DB);
    const now = Date.now();
    let [row] = await db.select().from(s.attempts).where(eq(s.attempts.id, c.req.param("id")));
    if (!row) return c.json({ error: "not-found" }, 404);
    if (row.status === "in_progress" && isExpired(row.endsAt, now)) row = await finalize(db, row, row.endsAt);

    const stored = await loadQuestionsByIds(db, row.questionIds);
    const ordered = orderByIds(row.questionIds, stored.map((x) => ({ id: x.question.id, ...x })));
    const answerRows = await loadAnswers(db, row.id);
    const answers = answerRows.map(toAnswerState);
    const attempt = toAttempt(row);

    if (row.status === "in_progress") {
      return c.json({ attempt, serverNow: now, questions: ordered.map((x) => toExamQuestion(x.question)), answers });
    }
    const hashNow = new Map(ordered.map((x) => [x.id, x.contentHash]));
    const staleQuestionIds = answerRows.filter((a) => hashNow.get(a.questionId) !== a.contentHash).map((a) => a.questionId);
    return c.json({ attempt, serverNow: now, questions: ordered.map((x) => x.question), answers, staleQuestionIds });
  })

  .put("/:id/answers", zValidator("json", answersBody), async (c) => {
    const db = getDb(c.env.DB);
    const now = Date.now();
    const [row] = await db.select().from(s.attempts).where(eq(s.attempts.id, c.req.param("id")));
    if (!row) return c.json({ error: "not-found" }, 404);
    if (row.status !== "in_progress" || !isAnswerWindowOpen(row.endsAt, now)) {
      if (row.status === "in_progress") await finalize(db, row, row.endsAt);
      return c.json({ error: "attempt-closed" }, 409);
    }
    const { answers } = c.req.valid("json");
    const allowed = new Set(row.questionIds);
    if (answers.some((a) => !allowed.has(a.questionId))) return c.json({ error: "unknown-question" }, 400);

    // Dedupe per soal: ambil updatedAt terbaru.
    const latest = new Map<string, (typeof answers)[number]>();
    for (const a of answers) {
      const prev = latest.get(a.questionId);
      if (!prev || a.updatedAt >= prev.updatedAt) latest.set(a.questionId, a);
    }
    const stored = await loadQuestionsByIds(db, [...latest.keys()]);
    const hashOf = new Map(stored.map((x) => [x.question.id, x.contentHash]));
    const stmts = [...latest.values()].map((a) =>
      db
        .insert(s.attemptAnswers)
        .values({
          attemptId: row.id, questionId: a.questionId, contentHash: hashOf.get(a.questionId) ?? "",
          choice: a.choice ?? null, flagged: a.flagged, timeSpentMs: a.timeSpentMs, updatedAt: a.updatedAt,
        })
        .onConflictDoUpdate({
          target: [s.attemptAnswers.attemptId, s.attemptAnswers.questionId],
          set: { choice: a.choice ?? null, flagged: a.flagged, timeSpentMs: a.timeSpentMs, updatedAt: a.updatedAt, contentHash: hashOf.get(a.questionId) ?? "" },
          // Jangan menimpa jawaban yang lebih baru (antrean klien bisa tiba terbalik).
          setWhere: sql`${s.attemptAnswers.updatedAt} <= ${a.updatedAt}`,
        }),
    );
    await db.batch(stmts as [(typeof stmts)[0], ...(typeof stmts)[0][]]);
    return c.json({ saved: stmts.length, serverNow: now });
  })

  .post("/:id/finish", async (c) => {
    const db = getDb(c.env.DB);
    const now = Date.now();
    const [row] = await db.select().from(s.attempts).where(eq(s.attempts.id, c.req.param("id")));
    if (!row) return c.json({ error: "not-found" }, 404);
    const done = await finalize(db, row, Math.min(now, row.endsAt));
    return c.json({ attempt: toAttempt(done), serverNow: now });
  })

  // Pembahasan satu soal saat latihan masih berjalan (mode belajar). Simulasi tidak boleh
  // membuka kunci sebelum selesai, jadi di luar mode latihan ditolak.
  .post("/:id/reveal", zValidator("json", z.object({ questionId: z.string().min(1) })), async (c) => {
    const db = getDb(c.env.DB);
    const [row] = await db.select().from(s.attempts).where(eq(s.attempts.id, c.req.param("id")));
    if (!row) return c.json({ error: "not-found" }, 404);
    if (row.mode !== "latihan") return c.json({ error: "reveal-not-allowed" }, 403);
    const { questionId } = c.req.valid("json");
    if (!row.questionIds.includes(questionId)) return c.json({ error: "unknown-question" }, 400);
    const [found] = await loadQuestionsByIds(db, [questionId]);
    if (!found) return c.json({ error: "not-found" }, 404);
    const q = found.question;
    const weights: Partial<Record<OptionKey, number>> = {};
    for (const o of q.options) if (o.weight != null) weights[o.key] = o.weight;
    return c.json({
      review: {
        id: q.id,
        ...(q.correct ? { correct: q.correct } : {}),
        ...(Object.keys(weights).length ? { weights } : {}),
        explanation: q.explanation,
        ...(q.reference ? { reference: q.reference } : {}),
      },
    });
  });
