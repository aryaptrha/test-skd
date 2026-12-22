import { drizzle } from "drizzle-orm/d1";
import { inArray } from "drizzle-orm";
import type { Question, ReviewStatus } from "@shared/domain/types";
import * as schema from "./schema";
import { chunk } from "../lib/exam";

export const getDb = (d1: D1Database) => drizzle(d1, { schema });
export type Db = ReturnType<typeof getDb>;

// D1 membatasi 100 parameter terikat per kueri.
const IN_CHUNK = 80;

export interface StoredQuestion {
  question: Question; // status sudah diganti dengan review_status dari D1
  contentHash: string;
  reviewStatus: ReviewStatus;
}

export async function loadQuestionsByIds(db: Db, ids: string[]): Promise<StoredQuestion[]> {
  const rows = (
    await Promise.all(chunk(ids, IN_CHUNK).map((c) => db.select().from(schema.questions).where(inArray(schema.questions.id, c))))
  ).flat();
  return rows.map(toStored);
}

export function toStored(r: typeof schema.questions.$inferSelect): StoredQuestion {
  return {
    question: { ...r.data, status: r.reviewStatus },
    contentHash: r.contentHash,
    reviewStatus: r.reviewStatus,
  };
}
