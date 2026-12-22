import { create } from "zustand";
import type { AnswerState, Attempt, ExamProfile, ExamQuestion, OptionKey } from "@shared/domain/types";
import { api, ApiError, type AttemptPayload, type ReviewItem } from "../lib/api";
import { lsDel, lsGet, lsSet, storageKeys } from "../lib/storage";

export type SyncState = "synced" | "pending" | "syncing" | "failed";

interface LocalPart {
  answers: Record<string, AnswerState>;
  dirty: string[];
  index: number;
  warned: number[];
}
interface StaticPart {
  attempt: Attempt;
  profile: ExamProfile;
  questions: ExamQuestion[];
  serverOffset: number;
  review?: ReviewItem[];
}

export interface ExamState {
  attemptId: string | null;
  status: "idle" | "ready" | "finishing" | "finished" | "failed";
  attempt: Attempt | null;
  profile: ExamProfile | null;
  questions: ExamQuestion[];
  answers: Record<string, AnswerState>;
  review: Record<string, ReviewItem>;
  index: number;
  serverOffset: number;
  dirty: string[];
  sync: SyncState;
  warned: number[];
  warning: number | null;
  finishError: string | null;
  expired: boolean;

  init: (payload: AttemptPayload, profile: ExamProfile, serverOffset: number) => void;
  reset: () => void;
  goTo: (i: number) => void;
  choose: (key: OptionKey | undefined) => void;
  toggleFlag: () => void;
  setReview: (item: ReviewItem) => void;
  markWarned: (minutes: number) => void;
  dismissWarning: () => void;
  markExpired: () => void;
  finish: (auto?: boolean) => Promise<boolean>;
  flushNow: () => Promise<void>;
}

const DEBOUNCE_MS = 600;
const RETRY_MIN = 2000;
const RETRY_MAX = 15000;

let debounceTimer: ReturnType<typeof setTimeout> | undefined;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let inflight: Promise<void> | null = null;
let failures = 0;
let enteredAt = Date.now();
let listenersBound = false;

const empty = (): Pick<ExamState,
  "attemptId" | "status" | "attempt" | "profile" | "questions" | "answers" | "review" | "index" | "serverOffset"
  | "dirty" | "sync" | "warned" | "warning" | "finishError" | "expired"> => ({
  attemptId: null, status: "idle", attempt: null, profile: null, questions: [], answers: {}, review: {}, index: 0,
  serverOffset: 0, dirty: [], sync: "synced", warned: [], warning: null, finishError: null, expired: false,
});

function serverNow(offset: number): number { return Date.now() + offset; }

export const useExam = create<ExamState>((set, get) => {
  const persist = () => {
    const s = get();
    if (!s.attemptId) return;
    const part: LocalPart = { answers: s.answers, dirty: s.dirty, index: s.index, warned: s.warned };
    lsSet(storageKeys.localPart(s.attemptId), part);
  };

  const clearTimers = () => {
    clearTimeout(debounceTimer); clearTimeout(retryTimer);
    debounceTimer = undefined; retryTimer = undefined;
  };

  const schedule = (ms: number) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => { void flush(); }, ms);
  };

  const markDirty = (qid: string) => {
    const s = get();
    const dirty = s.dirty.includes(qid) ? s.dirty : [...s.dirty, qid];
    set({ dirty, sync: s.sync === "failed" ? "failed" : "pending" });
    persist();
    if (s.sync !== "failed") schedule(DEBOUNCE_MS);
  };

  /** Tambahkan waktu yang dipakai di soal aktif ke jawabannya. */
  const leaveCurrent = () => {
    const s = get();
    const q = s.questions[s.index];
    if (!q || s.status !== "ready") { enteredAt = Date.now(); return; }
    const elapsed = Date.now() - enteredAt;
    enteredAt = Date.now();
    if (elapsed < 500) return;
    const prev = s.answers[q.id];
    const next: AnswerState = {
      questionId: q.id, choice: prev?.choice, flagged: prev?.flagged ?? false,
      timeSpentMs: (prev?.timeSpentMs ?? 0) + elapsed, updatedAt: serverNow(s.serverOffset),
    };
    set({ answers: { ...s.answers, [q.id]: next } });
    markDirty(q.id);
  };

  async function flush(): Promise<void> {
    if (inflight) return inflight;
    const s0 = get();
    if (!s0.attemptId || s0.status === "finished") return;
    if (!s0.dirty.length) { if (s0.sync !== "synced") set({ sync: "synced" }); return; }
    clearTimeout(debounceTimer); clearTimeout(retryTimer);
    const attemptId = s0.attemptId;
    const ids = [...s0.dirty];
    const sent = new Map<string, number>();
    const batch: AnswerState[] = [];
    for (const id of ids) { const a = s0.answers[id]; if (a) { batch.push(a); sent.set(id, a.updatedAt); } }
    set({ sync: "syncing" });
    inflight = (async () => {
      try {
        if (batch.length) await api.putAnswers(attemptId, batch);
        failures = 0;
        const cur = get();
        if (cur.attemptId !== attemptId) return;
        const still = cur.dirty.filter((id) => !sent.has(id) || cur.answers[id]?.updatedAt !== sent.get(id));
        set({ dirty: still, sync: still.length ? "pending" : "synced" });
        persist();
        if (still.length) schedule(DEBOUNCE_MS);
      } catch (e) {
        failures += 1;
        const cur = get();
        if (cur.attemptId !== attemptId) return;
        // 409/400-an dari server (waktu habis) tidak akan berhasil bila diulang tanpa batas, tetap dicoba pelan.
        const permanent = e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429;
        set({ sync: failures >= 2 || permanent ? "failed" : "pending" });
        const wait = Math.min(RETRY_MAX, RETRY_MIN * 2 ** Math.min(failures - 1, 3));
        retryTimer = setTimeout(() => { void flush(); }, permanent ? RETRY_MAX : wait);
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  }

  const bindListeners = () => {
    if (listenersBound || typeof window === "undefined") return;
    listenersBound = true;
    window.addEventListener("online", () => { failures = 0; void flush(); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void flush(); });
    window.addEventListener("pagehide", () => { void flush(); });
  };

  return {
    ...empty(),

    init(payload, profile, offset) {
      bindListeners();
      clearTimers(); inflight = null; failures = 0;
      const id = payload.attempt.id;
      const local = lsGet<LocalPart>(storageKeys.localPart(id));
      const answers: Record<string, AnswerState> = {};
      for (const a of payload.answers) answers[a.questionId] = a;
      const dirty: string[] = [];
      if (local) {
        // Gabungkan: yang lebih baru menang. Jawaban lokal yang lebih baru dari server dikirim ulang.
        for (const [qid, a] of Object.entries(local.answers)) {
          const srv = answers[qid];
          if (!srv || a.updatedAt > srv.updatedAt) { answers[qid] = a; dirty.push(qid); }
        }
      }
      const review: Record<string, ReviewItem> = {};
      for (const r of payload.review ?? []) review[r.id] = r;
      const index = Math.min(Math.max(local?.index ?? 0, 0), Math.max(payload.questions.length - 1, 0));
      enteredAt = Date.now();
      set({
        ...empty(), attemptId: id, status: payload.attempt.status === "finished" ? "finished" : "ready",
        attempt: payload.attempt, profile, questions: payload.questions, answers, review, index,
        serverOffset: offset, dirty, sync: dirty.length ? "pending" : "synced", warned: local?.warned ?? [],
      });
      const stat: StaticPart = { attempt: payload.attempt, profile, questions: payload.questions, serverOffset: offset, review: payload.review };
      lsSet(storageKeys.staticPart(id), stat);
      if (payload.attempt.status === "in_progress") lsSet("skd:active", id);
      persist();
      if (dirty.length) schedule(300);
    },

    reset() { clearTimers(); inflight = null; failures = 0; set(empty()); },

    goTo(i) {
      const s = get();
      if (s.status !== "ready" || i < 0 || i >= s.questions.length || i === s.index) return;
      leaveCurrent();
      set({ index: i });
      persist();
    },

    choose(key) {
      const s = get();
      const q = s.questions[s.index];
      if (!q || s.status !== "ready") return;
      if (serverNow(s.serverOffset) >= (s.attempt?.endsAt ?? Infinity)) return;
      // Mode latihan dengan pembahasan langsung: jawaban dikunci begitu pembahasan tampil.
      if (s.attempt?.mode === "latihan" && s.review[q.id] && s.answers[q.id]?.choice) return;
      const prev = s.answers[q.id];
      if (prev?.choice === key) return;
      const next: AnswerState = {
        questionId: q.id, choice: key, flagged: prev?.flagged ?? false,
        timeSpentMs: prev?.timeSpentMs ?? 0, updatedAt: serverNow(s.serverOffset),
      };
      set({ answers: { ...s.answers, [q.id]: next } });
      markDirty(q.id);
    },

    toggleFlag() {
      const s = get();
      const q = s.questions[s.index];
      if (!q || s.status !== "ready" || !s.profile?.ui.flagForReview) return;
      const prev = s.answers[q.id];
      const next: AnswerState = {
        questionId: q.id, choice: prev?.choice, flagged: !(prev?.flagged ?? false),
        timeSpentMs: prev?.timeSpentMs ?? 0, updatedAt: serverNow(s.serverOffset),
      };
      set({ answers: { ...s.answers, [q.id]: next } });
      markDirty(q.id);
    },

    setReview(item) { set({ review: { ...get().review, [item.id]: item } }); },

    markWarned(minutes) {
      const s = get();
      // Tandai semua ambang yang sudah terlewati agar peringatan yang terlewat tidak muncul susulan.
      const all = (s.profile?.ui.warnAtMinutes ?? []).filter((m) => m >= minutes);
      const warned = Array.from(new Set([...s.warned, ...all]));
      set({ warned, warning: minutes });
      persist();
    },
    dismissWarning() { set({ warning: null }); },
    markExpired() { if (!get().expired) set({ expired: true }); },

    async flushNow() {
      if (inflight) await inflight;
      await flush();
    },

    async finish(auto = false) {
      const s = get();
      if (!s.attemptId || s.status === "finishing" || s.status === "finished") return false;
      const id = s.attemptId;
      leaveCurrent();
      set({ status: "finishing", finishError: null, warning: null });
      failures = 0;
      const tries = auto ? 2 : 3;
      for (let i = 0; i < tries; i++) {
        await get().flushNow();
        if (!get().dirty.length) break;
        await new Promise((r) => setTimeout(r, 500 * (i + 1)));
      }
      if (get().dirty.length && !auto) {
        set({ status: "ready", finishError: "Sebagian jawaban belum terkirim ke server. Periksa koneksi lalu coba lagi." });
        return false;
      }
      try {
        await api.finish(id);
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Gagal mengirim hasil";
        set({ status: auto ? "failed" : "ready", finishError: msg });
        return false;
      }
      clearTimers();
      lsDel(storageKeys.localPart(id)); lsDel(storageKeys.staticPart(id));
      if (lsGet<string>("skd:active") === id) lsDel("skd:active");
      set({ status: "finished" });
      return true;
    },
  };
});

export function loadCachedStatic(id: string): StaticPart | null {
  return lsGet<StaticPart>(storageKeys.staticPart(id));
}

export function countByComponent(
  questions: ExamQuestion[], answers: Record<string, AnswerState>,
): Record<string, { total: number; answered: number; flagged: number }> {
  const out: Record<string, { total: number; answered: number; flagged: number }> = {};
  for (const q of questions) {
    const c = (out[q.component] ??= { total: 0, answered: 0, flagged: 0 });
    c.total += 1;
    const a = answers[q.id];
    if (a?.choice) c.answered += 1;
    if (a?.flagged) c.flagged += 1;
  }
  return out;
}
