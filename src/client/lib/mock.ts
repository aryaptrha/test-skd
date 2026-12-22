// API tiruan untuk pengembangan UI (VITE_MOCK_API=true). Data soal diambil dari content/questions.
// Uji manual lewat localStorage: skd:mock:duration (detik), skd:mock:offset (ms), skd:mock:fail = "1" (PUT jawaban gagal).
import type {
  AnswerState, Attempt, ExamProfile, ExamQuestion, OptionKey, Question, ReviewStatus, ScoreResult,
} from "@shared/domain/types";
import { ApiError, type AttemptPayload, type BankQuestion, type ReviewItem, type StartParams } from "./api";
import { lsGet, lsSet } from "./storage";

const questionFiles = import.meta.glob("/content/questions/*.json", { eager: true, import: "default" }) as Record<string, Question[]>;
const profileFiles = import.meta.glob("/content/profiles/*.json", { eager: true, import: "default" }) as Record<string, ExamProfile>;

const bank: Question[] = Object.values(questionFiles).flat();
const profiles: Record<string, ExamProfile> = Object.fromEntries(Object.values(profileFiles).map((p) => [p.id, p]));

interface Rec { attempt: Attempt; answers: Record<string, AnswerState> }
interface Db { attempts: Record<string, Rec>; status: Record<string, ReviewStatus> }

const DB_KEY = "skd:mock:db";
function db(): Db { return lsGet<Db>(DB_KEY) ?? { attempts: {}, status: {} }; }
function save(d: Db) { lsSet(DB_KEY, d); }

function numSetting(key: string, fallback: number): number {
  try { const v = Number(localStorage.getItem(key)); return Number.isFinite(v) && v !== 0 ? v : fallback; } catch { return fallback; }
}
function offset(): number { try { return Number(localStorage.getItem("skd:mock:offset")) || 0; } catch { return 0; } }
function now(): number { return Date.now() + offset(); }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j]!, r[i]!]; }
  return r;
}
const statusOf = (d: Db, q: Question): ReviewStatus => d.status[q.id] ?? q.status;
const toExam = (q: Question): ExamQuestion => ({
  id: q.id, component: q.component, topic: q.topic, stem: q.stem, stemSvg: q.stemSvg,
  options: q.options.map((o) => ({ key: o.key, text: o.text, svg: o.svg })),
});

function score(profile: ExamProfile, rec: Rec): ScoreResult {
  const per: ScoreResult["perComponent"] = {};
  let total = 0;
  const byId = new Map(bank.map((q) => [q.id, q]));
  for (const c of profile.components) {
    const ids = rec.attempt.questionIds.filter((id) => byId.get(id)?.component === c.id);
    if (!ids.length) continue;
    let s = 0;
    for (const id of ids) {
      const q = byId.get(id)!;
      const choice = rec.answers[id]?.choice;
      if (!choice) continue;
      if (c.scoring.kind === "correct-or-zero") s += q.correct === choice ? c.scoring.points : 0;
      else s += q.options.find((o) => o.key === choice)?.weight ?? 0;
    }
    const maxPer = c.scoring.kind === "correct-or-zero" ? c.scoring.points : c.scoring.max;
    const full = ids.length === c.questionCount;
    per[c.id] = { score: s, max: ids.length * maxPer, threshold: full ? c.threshold : 0, passed: full ? s >= c.threshold : true };
    total += s;
  }
  const full = rec.attempt.mode === "simulasi";
  return {
    perComponent: per, total, cumulativeThreshold: full ? profile.cumulativeThreshold : 0,
    passedAll: full && Object.values(per).every((r) => r.passed) && total >= profile.cumulativeThreshold,
  };
}

function finalize(d: Db, rec: Rec, at: number) {
  if (rec.attempt.status === "finished") return;
  rec.attempt.status = "finished";
  rec.attempt.finishedAt = Math.min(at, rec.attempt.endsAt);
  rec.attempt.result = score(profiles[rec.attempt.profileId]!, rec);
  save(d);
}

function payload(d: Db, rec: Rec): AttemptPayload {
  if (rec.attempt.status === "in_progress" && now() >= rec.attempt.endsAt) finalize(d, rec, now());
  const byId = new Map(bank.map((q) => [q.id, q]));
  const qs = rec.attempt.questionIds.map((id) => byId.get(id)!).filter(Boolean);
  const out: AttemptPayload = {
    attempt: rec.attempt, serverNow: now(), questions: qs.map(toExam), answers: Object.values(rec.answers),
  };
  if (rec.attempt.status === "finished") {
    out.result = rec.attempt.result;
    out.review = qs.map((q): ReviewItem => ({
      id: q.id,
      correct: q.correct,
      weights: q.component === "tkp" ? Object.fromEntries(q.options.map((o) => [o.key, o.weight ?? 0])) : undefined,
      explanation: q.explanation,
      reference: q.reference,
    }));
  }
  return out;
}

export async function handle(method: string, path: string, body: unknown): Promise<unknown> {
  await sleep(90);
  const d = db();
  const m = (re: RegExp) => path.match(re);
  let g: RegExpMatchArray | null;

  if (method === "GET" && path === "/api/profiles") return { profiles: Object.values(profiles) };
  if ((g = m(/^\/api\/attempts\/([^/]+)\/reveal$/)) && method === "POST") {
    const rec = d.attempts[g[1]!];
    if (!rec) throw new ApiError(404, "Percobaan tidak ditemukan");
    const q = bank.find((x) => x.id === (body as { questionId: string }).questionId);
    if (!q || !rec.attempt.questionIds.includes(q.id)) throw new ApiError(404, "Soal tidak ada");
    return {
      id: q.id, correct: q.correct,
      weights: q.component === "tkp" ? Object.fromEntries(q.options.map((o) => [o.key, o.weight ?? 0])) : undefined,
      explanation: q.explanation, reference: q.reference,
    } satisfies ReviewItem;
  }
  if (method === "GET" && (g = m(/^\/api\/profiles\/([^/]+)$/))) {
    const p = profiles[g[1]!];
    if (!p) throw new ApiError(404, "Profil tidak ditemukan");
    return p;
  }
  if (method === "POST" && path === "/api/attempts") {
    const p = body as StartParams;
    const profile = profiles[p.profileId];
    if (!profile) throw new ApiError(404, "Profil tidak ditemukan");
    const ok = (q: Question) => statusOf(d, q) !== "rejected";
    let picked: Question[] = [];
    if (p.mode === "simulasi") {
      for (const c of profile.components) {
        const pool = shuffle(bank.filter((q) => q.component === c.id && ok(q)));
        if (pool.length < c.questionCount) throw new ApiError(409, `Soal ${c.id.toUpperCase()} kurang: ${pool.length} dari ${c.questionCount}`);
        picked.push(...pool.slice(0, c.questionCount));
      }
    } else {
      picked = shuffle(bank.filter((q) => ok(q) && (!p.component || q.component === p.component) && (!p.topic || q.topic === p.topic))).slice(0, p.count ?? 20);
      if (!picked.length) throw new ApiError(409, "Tidak ada soal untuk pilihan ini");
    }
    const t = now();
    const seconds = numSetting("skd:mock:duration", p.mode === "simulasi" ? profile.durationMinutes * 60 : picked.length * 60);
    const id = `mock-${t.toString(36)}`;
    const rec: Rec = {
      answers: {},
      attempt: {
        id, profileId: p.profileId, mode: p.mode, status: "in_progress", startedAt: t, endsAt: t + seconds * 1000,
        questionIds: picked.map((q) => q.id),
      },
    };
    d.attempts[id] = rec; save(d);
    return payload(d, rec);
  }
  if (method === "GET" && path === "/api/attempts") {
    return Object.values(d.attempts).map((r) => payload(d, r).attempt).sort((a, b) => b.startedAt - a.startedAt);
  }
  if ((g = m(/^\/api\/attempts\/([^/]+)$/)) && method === "GET") {
    const rec = d.attempts[g[1]!];
    if (!rec) throw new ApiError(404, "Percobaan tidak ditemukan");
    return payload(d, rec);
  }
  if ((g = m(/^\/api\/attempts\/([^/]+)\/answers$/)) && method === "PUT") {
    if (localStorage.getItem("skd:mock:fail") === "1") throw new ApiError(503, "Server tidak tersedia (tiruan)");
    const rec = d.attempts[g[1]!];
    if (!rec) throw new ApiError(404, "Percobaan tidak ditemukan");
    if (rec.attempt.status === "finished" || now() > rec.attempt.endsAt + 5000) throw new ApiError(409, "Waktu ujian sudah habis");
    for (const a of (body as { answers: AnswerState[] }).answers) {
      const prev = rec.answers[a.questionId];
      if (!prev || prev.updatedAt <= a.updatedAt) rec.answers[a.questionId] = a;
    }
    save(d);
    return { ok: true };
  }
  if ((g = m(/^\/api\/attempts\/([^/]+)\/finish$/)) && method === "POST") {
    const rec = d.attempts[g[1]!];
    if (!rec) throw new ApiError(404, "Percobaan tidak ditemukan");
    finalize(d, rec, now());
    return rec.attempt;
  }
  if (method === "GET" && path === "/api/questions") {
    return bank.map((q): BankQuestion => ({ ...q, review_status: statusOf(d, q) }));
  }
  if ((g = m(/^\/api\/questions\/([^/]+)$/)) && method === "PATCH") {
    d.status[g[1]!] = (body as { status: ReviewStatus }).status; save(d);
    return { ok: true };
  }
  throw new ApiError(404, `Rute tiruan tidak ada: ${method} ${path}`);
}

export type { OptionKey };
