import type {
  AnswerState, Attempt, ExamProfile, ExamQuestion, OptionKey, Question, ReviewStatus, ScoreResult,
} from "@shared/domain/types";

export interface ReviewItem {
  id: string;
  correct?: OptionKey;
  /** Bobot tiap opsi (TKP). */
  weights?: Partial<Record<OptionKey, number>>;
  explanation: string;
  reference?: string;
}
export interface AttemptPayload {
  attempt: Attempt;
  serverNow: number;
  questions: ExamQuestion[];
  answers: AnswerState[];
  review?: ReviewItem[];
  result?: ScoreResult;
  /** Soal yang isinya berubah sesudah dijawab (server membandingkan content hash). */
  staleQuestionIds?: string[];
}
export interface StartParams {
  profileId: string;
  mode: "simulasi" | "latihan";
  component?: string;
  topic?: string;
  count?: number;
}
export type BankQuestion = Question & { review_status?: ReviewStatus };

export const MOCK = import.meta.env.VITE_MOCK_API === "true";

export class ApiError extends Error {
  status: number;
  data?: unknown;
  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function raw(method: string, path: string, body?: unknown): Promise<unknown> {
  // Perbandingan literal langsung supaya build produksi membuang cabang ini dan modul mock (berisi kunci jawaban) tidak ikut terkirim.
  if (import.meta.env.VITE_MOCK_API === "true") {
    const { handle } = await import("./mock");
    return handle(method, path, body);
  }
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Tidak ada koneksi");
  }
  let data: unknown = undefined;
  try { data = await res.json(); } catch { /* bukan JSON */ }
  if (!res.ok) {
    const d = data as { error?: unknown; message?: unknown } | undefined;
    const msg = typeof d?.error === "string" ? d.error : typeof d?.message === "string" ? d.message : res.statusText;
    throw new ApiError(res.status, msg, data);
  }
  return data;
}

type AnyQ = Omit<ExamQuestion, "options"> & Partial<Pick<Question, "correct" | "explanation" | "reference">> & {
  options: (ExamQuestion["options"][number] & { weight?: number })[];
};

function toExam(q: AnyQ): ExamQuestion {
  const out: ExamQuestion = {
    id: q.id, component: q.component, topic: q.topic, stem: q.stem,
    options: q.options.map((o) => (o.svg !== undefined ? { key: o.key, text: o.text, svg: o.svg } : { key: o.key, text: o.text })),
  };
  if (q.stemSvg !== undefined) out.stemSvg = q.stemSvg;
  return out;
}

/** Terima dua bentuk: kontrak ({review} terpisah) dan bentuk Worker saat ini (Question lengkap untuk percobaan selesai). */
export function normalizeAttempt(j: unknown): AttemptPayload {
  const r = j as {
    attempt: Attempt; serverNow: number; questions: AnyQ[]; answers?: AnswerState[];
    review?: ReviewItem[]; result?: ScoreResult; staleQuestionIds?: string[];
  };
  let review = r.review;
  if (!review && r.questions.some((q) => q.explanation !== undefined || q.correct !== undefined)) {
    review = r.questions.map((q) => {
      const weighted = q.options.length > 0 && q.options.every((o) => typeof o.weight === "number");
      return {
        id: q.id,
        correct: q.correct,
        weights: weighted ? Object.fromEntries(q.options.map((o) => [o.key, o.weight as number])) : undefined,
        explanation: q.explanation ?? "",
        reference: q.reference,
      };
    });
  }
  return {
    attempt: r.attempt,
    serverNow: r.serverNow,
    questions: r.questions.map(toExam),
    answers: r.answers ?? [],
    review,
    result: r.result ?? r.attempt.result,
    staleQuestionIds: r.staleQuestionIds,
  };
}

export const api = {
  startAttempt: async (p: StartParams) => normalizeAttempt(await raw("POST", "/api/attempts", p)),
  getAttempt: async (id: string) => normalizeAttempt(await raw("GET", `/api/attempts/${id}`)),
  putAnswers: async (id: string, answers: AnswerState[]) => { await raw("PUT", `/api/attempts/${id}/answers`, { answers }); },
  finish: async (id: string): Promise<Attempt> => {
    const j = (await raw("POST", `/api/attempts/${id}/finish`, {})) as { attempt?: Attempt } & Partial<Attempt>;
    return (j.attempt ?? j) as Attempt;
  },
  listAttempts: async (): Promise<{ attempts: Attempt[]; serverNow?: number }> => {
    const j = (await raw("GET", "/api/attempts")) as Attempt[] | { attempts: Attempt[]; serverNow?: number };
    return Array.isArray(j) ? { attempts: j } : j;
  },
  getProfile: async (id: string): Promise<ExamProfile> => {
    return (await raw("GET", `/api/profiles/${id}`)) as ExamProfile;
  },
  listProfiles: async (): Promise<ExamProfile[]> => {
    try {
      const j = (await raw("GET", "/api/profiles")) as ExamProfile[] | { profiles: ExamProfile[] };
      return Array.isArray(j) ? j : j.profiles;
    } catch {
      return [await api.getProfile(DEFAULT_PROFILE_ID)];
    }
  },
  /** Pembahasan satu soal saat latihan masih berjalan (mode belajar). Butuh dukungan server; 404/405 berarti belum ada. */
  reveal: async (id: string, questionId: string): Promise<ReviewItem> => {
    const j = (await raw("POST", `/api/attempts/${id}/reveal`, { questionId })) as { review?: ReviewItem } & Partial<ReviewItem>;
    return (j.review ?? j) as ReviewItem;
  },
  listQuestions: async (): Promise<BankQuestion[]> => {
    const j = (await raw("GET", "/api/questions")) as BankQuestion[] | { questions: BankQuestion[] };
    const list = Array.isArray(j) ? j : j.questions;
    return list.map((q) => ({ ...q, review_status: q.review_status ?? q.status }));
  },
  setQuestionStatus: async (id: string, status: ReviewStatus) => { await raw("PATCH", `/api/questions/${id}`, { status }); },
};

export const DEFAULT_PROFILE_ID = "bpk-cpns-2026-umum";

export function describeError(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 0) return "Tidak ada koneksi ke server.";
    const d = e.data as { error?: string; shortfall?: Record<string, number> } | undefined;
    if (d?.error === "insufficient-questions" && d.shortfall) {
      const parts = Object.entries(d.shortfall).filter(([, n]) => n > 0).map(([c, n]) => `${c.toUpperCase()} kurang ${n}`);
      return `Soal yang disetujui belum cukup (${parts.join(", ")}). Setujui lebih banyak soal di Bank soal.`;
    }
    if (e.status === 404) return "Data tidak ditemukan.";
    return e.message || "Terjadi kesalahan.";
  }
  return "Terjadi kesalahan.";
}
