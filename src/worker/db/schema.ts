import { sqliteTable, text, integer, primaryKey, index } from "drizzle-orm/sqlite-core";
import type { Question, ReviewStatus, ScoreResult } from "@shared/domain/types";

// Isi soal tinggal di git; D1 menyimpan salinan untuk dipakai ujian dan status review (DECISIONS butir 6).
export const questions = sqliteTable(
  "questions",
  {
    id: text("id").primaryKey(),
    component: text("component").notNull(),
    topic: text("topic").notNull(),
    contentHash: text("content_hash").notNull(),
    data: text("data", { mode: "json" }).$type<Question>().notNull(),
    reviewStatus: text("review_status").$type<ReviewStatus>().notNull().default("draft"),
    reviewedAt: integer("reviewed_at"),
  },
  (t) => [index("questions_status_idx").on(t.reviewStatus, t.component)],
);

export const attempts = sqliteTable(
  "attempts",
  {
    id: text("id").primaryKey(),
    profileId: text("profile_id").notNull(),
    mode: text("mode").$type<"simulasi" | "latihan">().notNull(),
    status: text("status").$type<"in_progress" | "finished">().notNull().default("in_progress"),
    startedAt: integer("started_at").notNull(),
    endsAt: integer("ends_at").notNull(),
    finishedAt: integer("finished_at"),
    questionIds: text("question_ids", { mode: "json" }).$type<string[]>().notNull(),
    result: text("result", { mode: "json" }).$type<ScoreResult>(),
  },
  (t) => [index("attempts_started_idx").on(t.startedAt)],
);

export const attemptAnswers = sqliteTable(
  "attempt_answers",
  {
    attemptId: text("attempt_id").notNull().references(() => attempts.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull(),
    contentHash: text("content_hash").notNull(), // versi soal saat dijawab (butir 7)
    choice: text("choice"),
    flagged: integer("flagged", { mode: "boolean" }).notNull().default(false),
    timeSpentMs: integer("time_spent_ms").notNull().default(0),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.attemptId, t.questionId] })],
);
