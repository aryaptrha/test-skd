import type { ComponentId, ExamProfile, Question } from "./types";

export type SelectionResult = { ok: true; ids: string[] } | { ok: false; shortfall: Record<ComponentId, number> };
type History = Map<string, number>;
type Rng = () => number;

/** Urut menurut paling jarang keluar, seri diacak. */
function byLeastSeen(qs: Question[], history: History, rng: Rng): Question[] {
  return qs
    .map((q) => ({ q, seen: history.get(q.id) ?? 0, r: rng() }))
    .sort((a, b) => a.seen - b.seen || a.r - b.r)
    .map((x) => x.q);
}

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Bagi `count` ke topik sebanding dengan jumlah soal tersedia (largest remainder), tidak melebihi ketersediaan. */
function allocate(avail: Map<string, number>, count: number): Map<string, number> {
  const total = [...avail.values()].reduce((s, n) => s + n, 0);
  const quota = new Map<string, number>();
  if (total === 0) return quota;
  const rows = [...avail].map(([t, n]) => {
    const share = (count * n) / total;
    return { t, n, base: Math.floor(share), frac: share - Math.floor(share) };
  });
  let left = count - rows.reduce((s, r) => s + r.base, 0);
  for (const r of [...rows].sort((a, b) => b.frac - a.frac)) {
    if (left <= 0) break;
    if (r.base < r.n) { r.base++; left--; }
  }
  for (const r of rows) quota.set(r.t, r.base);
  return quota;
}

/** Pilih `count` soal dari satu komponen: kuota per topik proporsional, di dalam topik yang paling jarang keluar. */
function pickFrom(pool: Question[], topics: string[], count: number, history: History, rng: Rng): Question[] | null {
  const byTopic = new Map<string, Question[]>();
  for (const q of pool) {
    if (!topics.includes(q.topic)) continue;
    (byTopic.get(q.topic) ?? byTopic.set(q.topic, []).get(q.topic)!).push(q);
  }
  const avail = new Map([...byTopic].map(([t, qs]) => [t, qs.length] as const));
  if ([...avail.values()].reduce((s, n) => s + n, 0) < count) return null;
  const quota = allocate(avail, count);
  const picked: Question[] = [];
  for (const [t, qs] of byTopic) picked.push(...byLeastSeen(qs, history, rng).slice(0, quota.get(t) ?? 0));
  return picked;
}

function approved(pool: Question[], component: ComponentId): Question[] {
  return pool.filter((q) => q.status === "approved" && q.component === component);
}

/** Pilih soal simulasi penuh. Urutan hasil mengikuti urutan komponen profil. */
export function selectQuestions(
  profile: ExamProfile,
  pool: Question[],
  history: History,
  rng: Rng = Math.random,
): SelectionResult {
  const ids: string[] = [];
  const shortfall: Record<ComponentId, number> = {};
  let short = false;
  for (const c of profile.components) {
    const avail = approved(pool, c.id).filter((q) => c.topics.includes(q.topic));
    const picked = pickFrom(avail, c.topics, c.questionCount, history, rng);
    if (!picked) { shortfall[c.id] = c.questionCount - avail.length; short = true; continue; }
    const ordered = profile.ui.shuffleQuestions
      ? shuffle(picked, rng)
      : picked.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    ids.push(...ordered.map((q) => q.id));
  }
  return short ? { ok: false, shortfall } : { ok: true, ids };
}

export interface PracticeRequest { component: ComponentId; topic?: string; count: number }

/** Mode latihan: satu komponen, topik opsional, jumlah bebas. Kurang soal => shortfall untuk komponen itu. */
export function selectPractice(
  profile: ExamProfile,
  pool: Question[],
  history: History,
  req: PracticeRequest,
  rng: Rng = Math.random,
): SelectionResult {
  const c = profile.components.find((x) => x.id === req.component);
  if (!c) return { ok: false, shortfall: { [req.component]: req.count } };
  const topics = req.topic ? [req.topic] : c.topics;
  if (req.topic && !c.topics.includes(req.topic)) return { ok: false, shortfall: { [c.id]: req.count } };
  const avail = approved(pool, c.id).filter((q) => topics.includes(q.topic));
  const picked = pickFrom(avail, topics, req.count, history, rng);
  if (!picked) return { ok: false, shortfall: { [c.id]: req.count - avail.length } };
  const ordered = shuffle(picked, rng);
  return { ok: true, ids: ordered.map((q) => q.id) };
}
