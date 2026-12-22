import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import type { AnswerState, ComponentResult, ExamProfile, ExamQuestion } from "@shared/domain/types";
import { api, describeError, type AttemptPayload, type ReviewItem } from "../lib/api";
import { loadProfile } from "../lib/session";
import { Coupon, ErrorNote, Field, LinkButton, SourceTag, Spinner, Stamp, cx } from "../components/ui";
import { OptionRow, Stem } from "../components/QuestionView";
import { formatDate, formatDuration } from "../lib/time";
import { humanizeTopic } from "../lib/format";
import { springSnap, tBase, tBaseOut } from "../lib/motion";
import { useDocumentTitle } from "../lib/hooks";

type Filter = "all" | "wrong" | "flagged" | "empty" | `c:${string}`;

export function Result() {
  const { id = "" } = useParams();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["attempt", id], queryFn: () => api.getAttempt(id) });
  const profileId = q.data?.attempt.profileId;
  const profile = useQuery({ queryKey: ["profile", profileId], queryFn: () => loadProfile(profileId!), enabled: !!profileId, staleTime: Infinity });
  useDocumentTitle("Hasil - SKD Lab");
  useEffect(() => { void qc.invalidateQueries({ queryKey: ["attempts"] }); }, [qc]);

  if (q.isLoading) return <TicketShell id={id}><Spinner label="Memuat hasil..." /></TicketShell>;
  if (q.error || !q.data) return <TicketShell id={id}><ErrorNote onRetry={() => void q.refetch()}>{describeError(q.error)}</ErrorNote></TicketShell>;
  if (q.data.attempt.status !== "finished") return <Navigate to={`/ujian/${id}`} replace />;
  if (profile.isLoading || !profile.data) {
    return <TicketShell id={id}>{profile.error ? <ErrorNote onRetry={() => void profile.refetch()}>{describeError(profile.error)}</ErrorNote> : <Spinner label="Memuat profil..." />}</TicketShell>;
  }
  return <ResultView data={q.data} profile={profile.data} />;
}

function TicketShell({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="pt-8 md:pt-12">
      <BackLink />
      <m.div layoutId={`ticket-${id}`} transition={springSnap} className="coupon coupon-active mt-3 min-h-24 p-5">{children}</m.div>
    </div>
  );
}

function BackLink() {
  return <Link to="/riwayat" className="cond text-[15px] font-semibold text-muted hover:text-ink">&larr; Riwayat</Link>;
}

function scoreOfAnswer(q: ExamQuestion, profile: ExamProfile, a: AnswerState | undefined, r: ReviewItem | undefined): { label: string; kind: "right" | "wrong" | "empty" | "weighted"; weight?: number; max?: number } {
  const comp = profile.components.find((c) => c.id === q.component);
  if (!a?.choice) return { label: "Kosong", kind: "empty" };
  if (comp?.scoring.kind === "weighted-option") {
    const w = r?.weights?.[a.choice] ?? 0;
    return { label: `Bobot ${w}`, kind: "weighted", weight: w, max: comp.scoring.max };
  }
  return r?.correct === a.choice ? { label: "Benar", kind: "right" } : { label: "Salah", kind: "wrong" };
}

function ResultView({ data, profile }: { data: AttemptPayload; profile: ExamProfile }) {
  const { attempt, questions, review } = data;
  const reduce = useReducedMotion();
  const result = data.result ?? attempt.result;
  const isSim = attempt.mode === "simulasi";
  const answers = useMemo(() => Object.fromEntries(data.answers.map((a) => [a.questionId, a])), [data.answers]);
  const reviewById = useMemo(() => Object.fromEntries((review ?? []).map((r) => [r.id, r])), [review]);
  const stale = useMemo(() => new Set(data.staleQuestionIds ?? []), [data.staleQuestionIds]);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);

  const comps = profile.components.filter((c) => questions.some((q) => q.component === c.id));
  const totalAnswered = data.answers.filter((a) => a.choice).length;
  const spent = attempt.finishedAt ? attempt.finishedAt - attempt.startedAt : 0;
  const flaggedTotal = data.answers.filter((a) => a.flagged).length;

  const rows = questions.map((q, i) => {
    const a = answers[q.id];
    const s = scoreOfAnswer(q, profile, a, reviewById[q.id]);
    const lowTkp = s.kind === "weighted" && (s.weight ?? 0) < (s.max ?? 0);
    return { q, i, a, s, wrong: s.kind === "wrong" || lowTkp };
  });
  const shown = rows.filter((r) => {
    if (filter === "all") return true;
    if (filter === "wrong") return r.wrong;
    if (filter === "flagged") return !!r.a?.flagged;
    if (filter === "empty") return r.s.kind === "empty";
    return r.q.component === filter.slice(2);
  });

  const filters: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "Semua", n: rows.length },
    { id: "wrong", label: "Salah saja", n: rows.filter((r) => r.wrong).length },
    { id: "flagged", label: "Ragu-ragu", n: flaggedTotal },
    { id: "empty", label: "Kosong", n: rows.filter((r) => r.s.kind === "empty").length },
    ...comps.map((c) => ({ id: `c:${c.id}` as Filter, label: c.id.toUpperCase(), n: rows.filter((r) => r.q.component === c.id).length })),
  ];

  return (
    <div className="pt-8 md:pt-12">
      <BackLink />
      <m.div layoutId={`ticket-${attempt.id}`} transition={springSnap} className="coupon coupon-active mt-3">
        <div className="flex flex-wrap items-start justify-between gap-4 p-5 md:p-6">
          <div>
            <div className="label">{isSim ? "Simulasi SKD" : "Latihan"}</div>
            <h1 className="cond text-[28px] font-semibold leading-tight">Hasil</h1>
            <p className="text-muted">Selesai {formatDate(attempt.finishedAt ?? attempt.startedAt)}</p>
          </div>
          {isSim && result ? (
            <div className="pr-2 pt-1">
              <Stamp tone={result.passedAll ? "pass" : "fail"} size={22} delay={0.12}>
                {result.passedAll ? "Lolos" : "Di bawah ambang"}
              </Stamp>
            </div>
          ) : null}
        </div>
        <div className="border-t border-dashed border-rule px-5 py-4 md:px-6">
          <div className="field-row flex-wrap gap-y-3">
            {isSim && result ? (
              <Field label="Total">
                <span className="num inline text-[28px]">{result.total}</span>
                <span className="text-muted"> / <span className="num inline">{result.cumulativeThreshold}</span></span>
              </Field>
            ) : result ? (
              <Field label="Skor"><span className="num inline text-[28px]">{result.total}</span></Field>
            ) : null}
            <Field label="Terjawab"><span className="num inline">{totalAnswered}</span> dari <span className="num inline">{questions.length}</span></Field>
            <Field label="Ragu-ragu"><span className="num inline">{flaggedTotal}</span></Field>
            {spent > 0 ? <Field label="Waktu dipakai">{formatDuration(spent)}</Field> : null}
          </div>
        </div>
      </m.div>

      {result ? (
        <section aria-label="Skor per komponen" className="mt-6 grid gap-3 md:grid-cols-3">
          {comps.map((c, i) => {
            const r = result.perComponent[c.id];
            if (!r) return null;
            return (
              <m.div
                key={c.id}
                initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ ...tBase, delay: Math.min(i, 2) * 0.06 }}
              >
                <ComponentCoupon id={c.id} label={c.label} r={r} index={i} judge={isSim} count={questions.filter((q) => q.component === c.id).length} />
              </m.div>
            );
          })}
        </section>
      ) : null}
      {!isSim ? <p className="mt-3 text-sm text-muted">Ambang lulus berlaku untuk simulasi penuh. Latihan hanya menunjukkan skor dari soal yang kamu kerjakan.</p> : null}
      <SourceTag profile={profile} className="mt-3" />

      <section aria-labelledby="h-review" className="mt-10">
        <h2 id="h-review" className="cond text-[22px] font-semibold">Review jawaban</h2>
        <div role="group" aria-label="Saring soal" className="mt-3 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}
              className="cond relative min-h-9 rounded-[2px] border border-rule px-3 py-1 text-[15px] font-semibold"
            >
              {filter === f.id ? <m.span layoutId="filter-ink" transition={springSnap} className="absolute inset-0 rounded-[2px] border-2 border-carbon bg-wash" aria-hidden /> : null}
              <span className="relative">{f.label} <span className="num inline text-muted">{f.n}</span></span>
            </button>
          ))}
        </div>

        {!review ? (
          <p className="mt-4 text-muted">Pembahasan belum tersedia dari server untuk percobaan ini.</p>
        ) : null}

        <ul className="mt-4 border-t border-soft">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((r, k) => (
              <ReviewRow
                key={r.q.id} row={r} profile={profile} review={reviewById[r.q.id]} stale={stale.has(r.q.id)}
                open={open === r.q.id} onToggle={() => setOpen(open === r.q.id ? null : r.q.id)} delay={Math.min(k, 5) * 0.025}
              />
            ))}
          </AnimatePresence>
        </ul>
        {shown.length === 0 ? <p className="py-6 text-muted">Tidak ada soal untuk saringan ini.</p> : null}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <LinkButton to="/" variant="primary">Simulasi baru</LinkButton>
        <LinkButton to="/latihan" variant="quiet">Latihan</LinkButton>
      </div>
    </div>
  );
}

function ComponentCoupon({ id, label, r, index, judge, count }: { id: string; label: string; r: ComponentResult; index: number; judge: boolean; count: number }) {
  const under = judge && !r.passed;
  const pct = r.max > 0 ? Math.min(100, (r.score / r.max) * 100) : 0;
  const tpct = r.max > 0 ? (r.threshold / r.max) * 100 : 0;
  return (
    <Coupon className="h-full p-4" active={under}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="label !text-ink">{id.toUpperCase()}</div>
          <div className="text-sm text-muted">{label}</div>
        </div>
        {judge ? (
          <Stamp tone={under ? "fail" : "pass"} size={13} delay={0.12 + index * 0.04}>
            {under ? "Di bawah" : "Lolos"}
          </Stamp>
        ) : null}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="num cond text-[56px] font-bold leading-none text-carbon">{r.score}</span>
        <span className="text-muted">dari <span className="num inline">{r.max}</span></span>
      </div>
      {/* Skala tetap 0 sampai skor maksimal; garis putus merah = ambang. */}
      <div className="relative mt-4 h-3 border border-rule" role="img" aria-label={judge ? `Skor ${r.score} dari ${r.max}, ambang ${r.threshold}` : `Skor ${r.score} dari ${r.max}`}>
        <div className="h-full bg-carbon" style={{ width: `${pct}%` }} />
        {judge ? <div className="absolute -top-1 -bottom-1 border-l-2 border-dashed" style={{ left: `${tpct}%`, borderColor: "var(--red)" }} aria-hidden /> : null}
      </div>
      {judge ? (
        <div className="mt-2 flex justify-between text-sm">
          <span className="text-muted">Ambang <span className="num inline font-semibold text-ink">{r.threshold}</span></span>
          <span className={under ? "font-semibold text-jet" : "text-muted"}>
            {under ? <>Kurang <span className="num inline">{r.threshold - r.score}</span></> : <>Lebih <span className="num inline">{r.score - r.threshold}</span></>}
          </span>
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted"><span className="num inline">{count}</span> soal dikerjakan</p>
      )}
    </Coupon>
  );
}

function ReviewRow({ row, profile, review, stale, open, onToggle, delay }: {
  row: { q: ExamQuestion; i: number; a?: AnswerState; s: ReturnType<typeof scoreOfAnswer>; wrong: boolean };
  profile: ExamProfile; review?: ReviewItem; stale: boolean; open: boolean; onToggle: () => void; delay: number;
}) {
  const { q, i, a, s } = row;
  const reduce = useReducedMotion();
  const maxW = review?.weights ? Math.max(...Object.values(review.weights).map((n) => n ?? 0)) : undefined;
  return (
    <m.li
      layout={reduce ? false : "position"}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1, transition: { ...tBase, delay } }}
      exit={{ opacity: 0, transition: tBaseOut }}
      transition={springSnap}
      className="border-b border-soft"
    >
      <button
        type="button" onClick={onToggle} aria-expanded={open}
        className="flex w-full items-center gap-3 px-1 py-3 text-left hover:bg-wash"
      >
        <span className="num cond w-9 flex-none text-[18px] font-semibold">{i + 1}</span>
        <span className="cond w-12 flex-none text-[15px] font-semibold">{q.component.toUpperCase()}</span>
        <span className="min-w-0 flex-1 truncate text-[16px]">
          <span className="text-muted">{humanizeTopic(q.topic)}</span>
          <span className="hidden sm:inline"> &middot; {q.stem.slice(0, 90)}</span>
        </span>
        {a?.flagged ? <span className="tag" title="Kamu menandai ragu-ragu">Ragu</span> : null}
        <span
          className={cx("tag", s.kind === "wrong" && "!text-jet", s.kind === "right" && "tag-mine", s.kind === "weighted" && (s.weight ?? 0) < (s.max ?? 0) && "!text-jet")}
        >
          {s.label}
        </span>
        <span aria-hidden className="w-4 flex-none text-muted">{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <m.div
            key="detail"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={tBase}
            className="overflow-hidden"
          >
            <div className="px-1 pt-1 pb-5 md:px-3">
              {stale ? <p className="mb-3 text-sm text-muted">Isi soal ini diubah setelah kamu menjawab. Kunci yang tampil adalah versi terbaru.</p> : null}
              <Stem q={q} />
              <div className="mt-4 flex max-w-[760px] flex-col gap-2">
                {q.options.map((o) => (
                  <OptionRow
                    key={o.key} opt={o} showText={!o.svg}
                    state={{ chosen: a?.choice === o.key, isKey: review?.correct === o.key, weight: review?.weights?.[o.key], maxWeight: maxW }}
                  />
                ))}
              </div>
              {review ? (
                <div className="mt-4 max-w-[68ch]">
                  <div className="label">Pembahasan</div>
                  <p className="mt-1 whitespace-pre-line leading-relaxed">{review.explanation}</p>
                  {review.reference ? <p className="mt-2 text-sm text-muted">Rujukan: {review.reference}</p> : null}
                </div>
              ) : null}
              {a?.timeSpentMs ? <p className="mt-3 text-sm text-muted">Waktu di soal ini: <span className="num inline">{Math.round(a.timeSpentMs / 1000)}</span> detik</p> : null}
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </m.li>
  );
}
