import { describe, expect, it } from "vitest";
import {
  contentHash, examProfileSchema, isExpired, questionSchemaFor, remainingMs, scoreAttempt,
  selectPractice, selectQuestions, serverOffset, shouldWarn,
} from "../src/shared/domain";
import type { ExamProfile, OptionKey, Question } from "../src/shared/domain";

import profileJson from "../content/profiles/bpk-cpns-2026-umum.json";

const profile = examProfileSchema.parse(profileJson) as ExamProfile;
const bankFiles = import.meta.glob<Question[]>("../content/questions/*.json", { eager: true, import: "default" });

const KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];
function mk(component: string, i: number, topic: string, status: Question["status"] = "approved"): Question {
  const weighted = component === "tkp";
  return {
    id: `${component}-${String(i).padStart(3, "0")}`, component, topic, stem: `Soal ${component} ${i}`,
    options: KEYS.map((key, k) => ({ key, text: `opsi ${key}`, ...(weighted ? { weight: k + 1 } : {}) })),
    ...(weighted ? {} : { correct: "A" as OptionKey }),
    explanation: "pembahasan", source: "manual", status, createdAt: 0,
  };
}
function bank(counts: Record<string, number>, status: Question["status"] = "approved"): Question[] {
  const out: Question[] = [];
  for (const c of profile.components) {
    for (let i = 1; i <= (counts[c.id] ?? 0); i++) out.push(mk(c.id, i, c.topics[(i - 1) % c.topics.length]!, status));
  }
  return out;
}
const full = bank({ twk: 30, tiu: 35, tkp: 45 });
/** Jawab semua dengan pilihan tertentu per komponen: benar (A) atau bobot tertinggi (E) / terendah (A). */
const answerAll = (qs: Question[], pick: (q: Question) => OptionKey | undefined) =>
  qs.map((q) => ({ questionId: q.id, choice: pick(q) }));

describe("profil", () => {
  it("valid dan sesuai Kepmen 321/2024", () => {
    expect(profile.components.map((c) => [c.id, c.questionCount, c.threshold])).toEqual([
      ["twk", 30, 65], ["tiu", 35, 80], ["tkp", 45, 166],
    ]);
    expect(profile.durationMinutes).toBe(100);
    expect(profile.cumulativeThreshold).toBe(311);
    expect(profile.verified2026).toBe(false);
  });
  it("menolak komponen duplikat", () => {
    const bad = { ...profile, components: [profile.components[0]!, profile.components[0]!] };
    expect(examProfileSchema.safeParse(bad).success).toBe(false);
  });
});

describe("bank soal lolos skema", () => {
  const schema = questionSchemaFor(profile);
  it("semua berkas tervalidasi", () => {
    let n = 0;
    for (const qs of Object.values(bankFiles)) {
      for (const q of qs) {
        const r = schema.safeParse(q);
        if (!r.success) throw new Error(`${q.id}: ${r.error.issues.map((i) => i.message).join("; ")}`);
        n++;
      }
    }
    expect(n).toBeGreaterThanOrEqual(110);
  });
  it("menolak TKP tanpa bobot dan TIU dengan weight", () => {
    const t = mk("tkp", 1, "tik"); delete t.options[0]!.weight;
    expect(schema.safeParse(t).success).toBe(false);
    const u = mk("tiu", 1, "numerik-berhitung"); u.options[0]!.weight = 1;
    expect(schema.safeParse(u).success).toBe(false);
    expect(schema.safeParse(mk("tiu", 1, "topik-liar")).success).toBe(false);
  });
});

describe("contentHash", () => {
  it("stabil dan berubah bila isi berubah", async () => {
    const q = mk("tiu", 1, "numerik-berhitung");
    const h = await contentHash(q);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(await contentHash({ ...q })).toBe(h);
    expect(await contentHash({ ...q, explanation: "lain" })).not.toBe(h);
    expect(await contentHash({ ...q, correct: "B" })).not.toBe(h);
    expect(await contentHash({ ...q, status: "rejected" })).toBe(h);
  });
});

describe("scoreAttempt", () => {
  it("semua kosong = 0", () => {
    const r = scoreAttempt(profile, full, []);
    expect(r.total).toBe(0);
    expect(r.passedAll).toBe(false);
    expect(r.perComponent.tkp).toMatchObject({ score: 0, max: 225, passed: false });
  });
  it("semua benar = 150/175/225/550", () => {
    const r = scoreAttempt(profile, full, answerAll(full, (q) => (q.component === "tkp" ? "E" : "A")));
    expect([r.perComponent.twk!.score, r.perComponent.tiu!.score, r.perComponent.tkp!.score, r.total]).toEqual([150, 175, 225, 550]);
    expect(r.perComponent.twk!.max).toBe(150);
    expect(r.passedAll).toBe(true);
  });
  // twk 13 benar = 65, tiu 16 = 80, tkp: 166 dari 45 soal
  function build(twkRight: number, tiuRight: number, tkpTarget: number) {
    const ans: { questionId: string; choice?: OptionKey }[] = [];
    full.filter((q) => q.component === "twk").forEach((q, i) => ans.push({ questionId: q.id, choice: i < twkRight ? "A" : "B" }));
    full.filter((q) => q.component === "tiu").forEach((q, i) => ans.push({ questionId: q.id, choice: i < tiuRight ? "A" : "B" }));
    // TKP: mulai semua bobot 1 (A) = 45, naikkan ke E (+4 per soal) lalu sisa.
    let extra = tkpTarget - 45;
    full.filter((q) => q.component === "tkp").forEach((q) => {
      const up = Math.min(4, extra); extra -= up;
      ans.push({ questionId: q.id, choice: KEYS[up]! });
    });
    return scoreAttempt(profile, full, ans);
  }
  it("tepat di ambang = lulus", () => {
    const r = build(13, 16, 166);
    expect([r.perComponent.twk!.score, r.perComponent.tiu!.score, r.perComponent.tkp!.score, r.total]).toEqual([65, 80, 166, 311]);
    expect(r.passedAll).toBe(true);
  });
  it("satu poin di bawah = gagal", () => {
    expect(build(13, 16, 165).passedAll).toBe(false);
    expect(build(13, 16, 165).perComponent.tkp!.passed).toBe(false);
    expect(build(12, 16, 166).perComponent.twk!.score).toBe(60); // kelipatan 5: 60 < 65
    expect(build(12, 16, 166).passedAll).toBe(false);
    expect(build(13, 15, 166).passedAll).toBe(false);
  });
  it("total tinggi tetapi satu komponen rendah => passedAll false", () => {
    const r = build(0, 35, 225);
    expect(r.total).toBe(175 + 225);
    expect(r.perComponent.twk!.passed).toBe(false);
    expect(r.passedAll).toBe(false);
  });
  it("syarat kumulatif berdiri sendiri", () => {
    const p = { ...profile, cumulativeThreshold: 400 };
    const r = scoreAttempt(p, full, answerAll(full, (q) => (q.component === "tkp" ? "B" : "A")));
    expect(r.perComponent.tkp!.score).toBe(90);
    const hi = { ...p, cumulativeThreshold: 551 };
    expect(scoreAttempt(hi, full, answerAll(full, (q) => (q.component === "tkp" ? "E" : "A"))).passedAll).toBe(false);
  });
});

describe("selectQuestions", () => {
  const rng = () => 0.5;
  it("memilih 110 soal berurutan menurut komponen profil", () => {
    const r = selectQuestions(profile, full, new Map(), rng);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.ids).toHaveLength(110);
    expect(new Set(r.ids).size).toBe(110);
    const comps = r.ids.map((id) => id.split("-")[0]);
    expect(comps.slice(0, 30).every((c) => c === "twk")).toBe(true);
    expect(comps.slice(30, 65).every((c) => c === "tiu")).toBe(true);
    expect(comps.slice(65).every((c) => c === "tkp")).toBe(true);
  });
  it("kurang soal => shortfall per komponen", () => {
    const r = selectQuestions(profile, bank({ twk: 30, tiu: 30, tkp: 40 }), new Map(), rng);
    expect(r).toEqual({ ok: false, shortfall: { tiu: 5, tkp: 5 } });
  });
  it("hanya soal approved", () => {
    const pool = bank({ twk: 30, tiu: 35, tkp: 45 });
    pool[0]!.status = "draft";
    const r = selectQuestions(profile, pool, new Map(), rng);
    expect(r).toEqual({ ok: false, shortfall: { twk: 1 } });
    const drafts = bank({ twk: 30, tiu: 35, tkp: 45 }, "draft");
    expect(selectQuestions(profile, drafts, new Map(), rng).ok).toBe(false);
  });
  it("memprioritaskan soal yang belum pernah keluar", () => {
    const pool = [...bank({ twk: 36, tiu: 35, tkp: 45 })];
    // 6 soal twk terakhir belum pernah keluar, sisanya sudah 3 kali
    const hist = new Map<string, number>();
    pool.filter((q) => q.component === "twk").forEach((q, i) => hist.set(q.id, i < 30 ? 3 : 0));
    const r = selectQuestions(profile, pool, hist, rng);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    for (let i = 31; i <= 36; i++) expect(r.ids).toContain(`twk-0${i}`);
  });
  it("menyebar topik proporsional", () => {
    const pool = bank({ twk: 60, tiu: 35, tkp: 45 }); // 12 per topik twk
    const r = selectQuestions(profile, pool, new Map(), rng);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const byId = new Map(pool.map((q) => [q.id, q]));
    const counts: Record<string, number> = {};
    for (const id of r.ids.slice(0, 30)) counts[byId.get(id)!.topic] = (counts[byId.get(id)!.topic] ?? 0) + 1;
    expect(Object.values(counts)).toEqual([6, 6, 6, 6, 6]);
  });
  it("latihan: komponen, topik, jumlah", () => {
    const r = selectPractice(profile, full, new Map(), { component: "tkp", topic: "tik", count: 5 }, rng);
    expect(r.ok && r.ids.length).toBe(5);
    const short = selectPractice(profile, full, new Map(), { component: "tkp", topic: "tik", count: 50 }, rng);
    expect(short.ok).toBe(false);
    if (!short.ok) expect(short.shortfall.tkp).toBeGreaterThan(0);
    expect(selectPractice(profile, full, new Map(), { component: "xx", count: 1 }, rng).ok).toBe(false);
    expect(selectPractice(profile, full, new Map(), { component: "twk", count: 10 }, rng).ok).toBe(true);
  });
});

describe("timer", () => {
  it("offset dan sisa waktu", () => {
    const off = serverOffset(10_000, 4_000); // server 6 detik di depan
    expect(off).toBe(6_000);
    expect(remainingMs(20_000, 5_000, off)).toBe(9_000);
    expect(remainingMs(20_000, 99_000, off)).toBe(0);
  });
  it("isExpired tepat di batas", () => {
    expect(isExpired(1_000, 999, 0)).toBe(false);
    expect(isExpired(1_000, 1_000, 0)).toBe(true);
    expect(isExpired(1_000, 500, 600)).toBe(true);
  });
  it("shouldWarn", () => {
    const min = 60_000;
    expect(shouldWarn(11 * min, [10, 1], [])).toBeNull();
    expect(shouldWarn(10 * min, [10, 1], [])).toBe(10);
    expect(shouldWarn(9 * min, [10, 1], [10])).toBeNull();
    expect(shouldWarn(30_000, [10, 1], [10])).toBe(1);
    expect(shouldWarn(30_000, [10, 1], [10, 1])).toBeNull();
    expect(shouldWarn(0, [10, 1], [])).toBeNull();
  });
});
