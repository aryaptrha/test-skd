import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { and, eq, type SQL } from "drizzle-orm";
import type { Env } from "../env";
import * as s from "../db/schema";
import { getDb, toStored } from "../db/repo";

const listQuery = z.object({
  status: z.enum(["draft", "approved", "rejected"]).optional(),
  component: z.string().optional(),
  topic: z.string().optional(),
});
const patchBody = z.object({ status: z.enum(["draft", "approved", "rejected"]) });

export const questionRoutes = new Hono<{ Bindings: Env }>()
  .get("/", zValidator("query", listQuery), async (c) => {
    const f = c.req.valid("query");
    const conds: SQL[] = [];
    if (f.status) conds.push(eq(s.questions.reviewStatus, f.status));
    if (f.component) conds.push(eq(s.questions.component, f.component));
    if (f.topic) conds.push(eq(s.questions.topic, f.topic));
    const rows = await getDb(c.env.DB).select().from(s.questions).where(conds.length ? and(...conds) : undefined).orderBy(s.questions.id);
    // Versi lengkap (dengan kunci): hanya untuk pemilik, di balik Access.
    return c.json({ questions: rows.map((r) => ({ ...toStored(r).question, contentHash: r.contentHash, reviewedAt: r.reviewedAt ?? undefined })) });
  })
  .patch("/:id", zValidator("json", patchBody), async (c) => {
    const { status } = c.req.valid("json");
    const db = getDb(c.env.DB);
    const res = await db
      .update(s.questions)
      .set({ reviewStatus: status, reviewedAt: Date.now() })
      .where(eq(s.questions.id, c.req.param("id")))
      .returning({ id: s.questions.id, reviewStatus: s.questions.reviewStatus, reviewedAt: s.questions.reviewedAt });
    if (!res[0]) return c.json({ error: "not-found" }, 404);
    return c.json(res[0]);
  });
