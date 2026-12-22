import { z } from "zod";
import type { ExamProfile, Question } from "./types";

const optionKey = z.enum(["A", "B", "C", "D", "E"]);

export const questionOptionSchema = z.object({
  key: optionKey,
  text: z.string().trim().min(1),
  weight: z.number().int().optional(),
  svg: z.string().optional(),
});

/** Struktur soal tanpa aturan yang bergantung pada profil. Lihat questionSchemaFor untuk aturan lengkap. */
export const questionSchema = z
  .object({
    id: z.string().min(1),
    component: z.string().min(1),
    topic: z.string().min(1),
    stem: z.string().trim().min(1),
    stemSvg: z.string().optional(),
    options: z.array(questionOptionSchema).length(5),
    correct: optionKey.optional(),
    explanation: z.string().trim().min(1),
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    source: z.enum(["manual", "ai"]),
    status: z.enum(["draft", "approved", "rejected"]),
    reference: z.string().optional(),
    referenceChecked: z.boolean().optional(),
    createdAt: z.number(),
  })
  .superRefine((q, ctx) => {
    if (q.options.map((o) => o.key).join("") !== "ABCDE") {
      ctx.addIssue({ code: "custom", message: "kunci opsi harus A-E berurutan", path: ["options"] });
    }
    if (new Set(q.options.map((o) => o.text.trim())).size !== q.options.length) {
      ctx.addIssue({ code: "custom", message: "ada opsi dengan teks sama", path: ["options"] });
    }
  });

const scoringRule = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("correct-or-zero"), points: z.number().positive() }),
  z.object({ kind: z.literal("weighted-option"), min: z.number().int(), max: z.number().int() }),
]);

const componentConfig = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  label: z.string().min(1),
  questionCount: z.number().int().positive(),
  scoring: scoringRule,
  threshold: z.number().nonnegative(),
  topics: z.array(z.string().min(1)).min(1),
});

export const examProfileSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    durationMinutes: z.number().positive(),
    components: z.array(componentConfig).min(1),
    cumulativeThreshold: z.number().nonnegative(),
    tkpUniqueWeights: z.boolean(),
    ui: z.object({
      navigation: z.enum(["free", "sequential"]),
      shuffleQuestions: z.boolean(),
      shuffleOptions: z.boolean(),
      flagForReview: z.boolean(),
      confirmFinish: z.enum(["none", "single", "two-step"]),
      warnAtMinutes: z.array(z.number().positive()),
    }),
    formatSource: z.string().min(1),
    verified2026: z.boolean(),
    sourceNote: z.string(),
  })
  .superRefine((p, ctx) => {
    const ids = p.components.map((c) => c.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", message: "id komponen duplikat", path: ["components"] });
    }
    p.components.forEach((c, i) => {
      if (new Set(c.topics).size !== c.topics.length) {
        ctx.addIssue({ code: "custom", message: `topik duplikat di ${c.id}`, path: ["components", i, "topics"] });
      }
      if (c.scoring.kind === "weighted-option" && c.scoring.min > c.scoring.max) {
        ctx.addIssue({ code: "custom", message: "min > max", path: ["components", i, "scoring"] });
      }
    });
  });

/** Skema soal lengkap untuk satu profil: komponen, topik, dan aturan kunci/bobot dari ComponentConfig.scoring. */
export function questionSchemaFor(profile: ExamProfile) {
  return questionSchema.superRefine((q, ctx) => {
    const comp = profile.components.find((c) => c.id === q.component);
    if (!comp) {
      ctx.addIssue({ code: "custom", message: `komponen "${q.component}" tidak ada di profil`, path: ["component"] });
      return;
    }
    if (!comp.topics.includes(q.topic)) {
      ctx.addIssue({ code: "custom", message: `topik "${q.topic}" bukan slug resmi ${comp.id}`, path: ["topic"] });
    }
    if (!new RegExp(`^${comp.id}-\\d{3}$`).test(q.id)) {
      ctx.addIssue({ code: "custom", message: `id harus berpola ${comp.id}-NNN`, path: ["id"] });
    }
    if (comp.scoring.kind === "correct-or-zero") {
      if (!q.correct) ctx.addIssue({ code: "custom", message: "correct wajib", path: ["correct"] });
      if (q.options.some((o) => o.weight !== undefined)) {
        ctx.addIssue({ code: "custom", message: "opsi tidak boleh punya weight", path: ["options"] });
      }
    } else {
      const { min, max } = comp.scoring;
      if (q.correct !== undefined) ctx.addIssue({ code: "custom", message: "correct tidak boleh ada", path: ["correct"] });
      const w = q.options.map((o) => o.weight);
      if (w.some((x) => x === undefined || x < min || x > max)) {
        ctx.addIssue({ code: "custom", message: `weight harus bilangan bulat ${min}-${max} di tiap opsi`, path: ["options"] });
      } else if (profile.tkpUniqueWeights && new Set(w).size !== w.length) {
        ctx.addIssue({ code: "custom", message: "bobot harus unik per soal", path: ["options"] });
      }
    }
  });
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** SHA-256 hex dari stem, gambar, opsi (termasuk bobot), kunci, dan pembahasan. Urutan field tetap. */
export async function contentHash(q: Question): Promise<string> {
  const canonical = JSON.stringify([
    q.stem,
    q.stemSvg ?? null,
    q.options.map((o) => [o.key, o.text, o.weight ?? null, o.svg ?? null]),
    q.correct ?? null,
    q.explanation,
  ]);
  return sha256Hex(canonical);
}
