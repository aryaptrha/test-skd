import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import type { ReviewStatus } from "@shared/domain/types";
import { api, describeError, type BankQuestion } from "../lib/api";
import { Button, ErrorNote, PageTitle, Spinner, Stamp, cx } from "../components/ui";
import { OptionRow, Stem } from "../components/QuestionView";
import { humanizeTopic } from "../lib/format";
import { springSnap, tBase, tBaseOut } from "../lib/motion";
import { useDocumentTitle } from "../lib/hooks";

const STATUS: Record<ReviewStatus, string> = { draft: "Draft", approved: "Disetujui", rejected: "Ditolak" };
type StatusFilter = ReviewStatus | "all";

export function Bank() {
  useDocumentTitle("Bank soal - SKD Lab");
  const qc = useQueryClient();
  const reduce = useReducedMotion();
  const list = useQuery({ queryKey: ["bank"], queryFn: () => api.listQuestions() });
  const [status, setStatus] = useState<StatusFilter>("draft");
  const [comp, setComp] = useState<string>("all");
  const [selected, setSelected] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: ({ id, s }: { id: string; s: ReviewStatus }) => api.setQuestionStatus(id, s),
    onMutate: async ({ id, s }) => {
      await qc.cancelQueries({ queryKey: ["bank"] });
      const prev = qc.getQueryData<BankQuestion[]>(["bank"]);
      qc.setQueryData<BankQuestion[]>(["bank"], (old) => old?.map((q) => (q.id === id ? { ...q, review_status: s } : q)));
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(["bank"], ctx.prev); },
    onSettled: () => { void qc.invalidateQueries({ queryKey: ["bank"] }); },
  });

  const all = list.data ?? [];
  const st = (q: BankQuestion): ReviewStatus => q.review_status ?? q.status;
  const counts = useMemo(() => {
    const c = { all: all.length, draft: 0, approved: 0, rejected: 0 };
    for (const q of all) c[st(q)] += 1;
    return c;
  }, [all]);
  const comps = useMemo(() => Array.from(new Set(all.map((q) => q.component))).sort(), [all]);
  const shown = all.filter((q) => (status === "all" || st(q) === status) && (comp === "all" || q.component === comp));
  const current = shown.find((q) => q.id === selected) ?? null;

  if (list.isLoading) return <><PageTitle>Bank soal</PageTitle><Spinner label="Memuat bank soal..." /></>;
  if (list.error) return <><PageTitle>Bank soal</PageTitle><ErrorNote onRetry={() => void list.refetch()}>{describeError(list.error)}</ErrorNote></>;

  const statusFilters: { id: StatusFilter; label: string; n: number }[] = [
    { id: "draft", label: "Draft", n: counts.draft }, { id: "approved", label: "Disetujui", n: counts.approved },
    { id: "rejected", label: "Ditolak", n: counts.rejected }, { id: "all", label: "Semua", n: counts.all },
  ];

  const move = (dir: 1 | -1) => {
    const i = shown.findIndex((q) => q.id === selected);
    const next = shown[Math.min(Math.max(i + dir, 0), shown.length - 1)];
    if (next) setSelected(next.id);
  };
  const decide = (q: BankQuestion, s: ReviewStatus) => {
    const i = shown.findIndex((x) => x.id === q.id);
    mut.mutate({ id: q.id, s });
    // Setelah menilai dari daftar "Draft", lanjut ke soal berikutnya supaya review cepat.
    if (status !== "all" && status !== s) setSelected(shown[i + 1]?.id ?? shown[i - 1]?.id ?? null);
  };

  return (
    <div>
      <PageTitle sub="Hanya soal berstatus Disetujui yang masuk ke simulasi dan latihan.">Bank soal</PageTitle>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div role="group" aria-label="Saring menurut status" className="flex flex-wrap gap-2">
          {statusFilters.map((f) => (
            <button
              key={f.id} type="button" aria-pressed={status === f.id} onClick={() => { setStatus(f.id); setSelected(null); }}
              className="cond relative min-h-9 rounded-[2px] border border-rule px-3 py-1 text-[15px] font-semibold"
            >
              {status === f.id ? <m.span layoutId="bank-status" transition={springSnap} className="absolute inset-0 rounded-[2px] border-2 border-carbon bg-wash" aria-hidden /> : null}
              <span className="relative">{f.label} <span className="num inline text-muted">{f.n}</span></span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Saring menurut komponen" className="flex gap-2">
          {["all", ...comps].map((c) => (
            <button
              key={c} type="button" aria-pressed={comp === c} onClick={() => { setComp(c); setSelected(null); }}
              className="cond relative min-h-9 rounded-[2px] border border-rule px-3 py-1 text-[15px] font-semibold"
            >
              {comp === c ? <m.span layoutId="bank-comp" transition={springSnap} className="absolute inset-0 rounded-[2px] border-2 border-carbon bg-wash" aria-hidden /> : null}
              <span className="relative">{c === "all" ? "Semua komponen" : c.toUpperCase()}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(320px,2fr)_3fr]">
        <ul className="max-h-[70vh] overflow-y-auto border-t border-rule lg:max-h-[calc(100dvh-260px)]" aria-label="Daftar soal">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((q) => {
              const s = st(q);
              const on = q.id === current?.id;
              return (
                <m.li
                  key={q.id} layout={reduce ? false : "position"} transition={springSnap}
                  initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1, transition: tBase }} exit={{ opacity: 0, transition: tBaseOut }}
                  className="border-b border-soft"
                >
                  <button
                    type="button" onClick={() => setSelected(q.id)} aria-current={on ? "true" : undefined}
                    className={cx("relative flex w-full items-start gap-3 px-2 py-2.5 text-left hover:bg-wash", on && "bg-wash")}
                  >
                    {on ? <m.span layoutId="bank-row-mark" transition={springSnap} className="absolute inset-y-0 left-0 w-[3px] bg-carbon" aria-hidden /> : null}
                    <span className="cond w-[72px] flex-none pt-0.5 text-[14px] font-semibold">{q.id}</span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-[15px] leading-snug">{q.stem}</span>
                      <span className="text-[13px] text-muted">{humanizeTopic(q.topic)}</span>
                    </span>
                    <span className={cx("tag flex-none", s === "rejected" && "!text-jet", s === "approved" && "tag-mine")}>{STATUS[s]}</span>
                  </button>
                </m.li>
              );
            })}
          </AnimatePresence>
          {shown.length === 0 ? <li className="p-4 text-muted">Tidak ada soal untuk saringan ini.</li> : null}
        </ul>

        <div className="min-w-0">
          {current ? (
            <Detail key={current.id} q={current} status={st(current)} onDecide={(s) => decide(current, s)} onPrev={() => move(-1)} onNext={() => move(1)} pending={mut.isPending} />
          ) : (
            <p className="coupon p-5 text-muted">Pilih soal di daftar untuk membaca soal, kunci, pembahasan, dan rujukannya.</p>
          )}
          {mut.error ? <ErrorNote>{describeError(mut.error)}</ErrorNote> : null}
        </div>
      </div>
    </div>
  );
}

function Detail({ q, status, onDecide, onPrev, onNext, pending }: {
  q: BankQuestion; status: ReviewStatus; onDecide: (s: ReviewStatus) => void; onPrev: () => void; onNext: () => void; pending: boolean;
}) {
  const weighted = q.options.some((o) => typeof o.weight === "number");
  const maxW = weighted ? Math.max(...q.options.map((o) => o.weight ?? 0)) : undefined;
  return (
    <m.article
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={tBase}
      className="coupon coupon-active p-5"
      aria-label={`Soal ${q.id}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="field-row flex-wrap gap-y-2">
          <div><div className="label">Nomor</div><div className="field-value">{q.id}</div></div>
          <div><div className="label">Topik</div><div className="field-value text-[17px]" style={{ fontWeight: 500 }}>{humanizeTopic(q.topic)}</div></div>
          <div><div className="label">Sumber</div><div className="field-value text-[17px]" style={{ fontWeight: 500 }}>{q.source === "ai" ? "Dibuat AI" : "Manual"}</div></div>
        </div>
        <Stamp tone={status === "approved" ? "pass" : status === "rejected" ? "fail" : "muted"} size={14} key={status}>
          {STATUS[status]}
        </Stamp>
      </div>

      <div className="mt-4"><Stem q={q} /></div>
      <div className="mt-4 flex max-w-[760px] flex-col gap-2">
        {q.options.map((o) => (
          <OptionRow
            key={o.key} showText={!o.svg}
            opt={{ key: o.key, text: o.text, svg: o.svg }}
            state={{ isKey: !weighted && q.correct === o.key, weight: weighted ? o.weight : undefined, maxWeight: maxW }}
          />
        ))}
      </div>

      <div className="mt-4 max-w-[68ch]">
        <div className="label">Pembahasan</div>
        <p className="mt-1 whitespace-pre-line leading-relaxed">{q.explanation}</p>
        {q.reference ? (
          <p className="mt-2 text-sm text-muted">
            Rujukan: {q.reference}{" "}
            <span className="tag">{q.referenceChecked ? "Sudah dicocokkan dengan sumber" : "Belum dicocokkan dengan sumber"}</span>
          </p>
        ) : q.component === "twk" ? (
          <p className="mt-2 text-sm text-muted">Belum ada rujukan.</p>
        ) : null}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-soft pt-4">
        <Button variant="primary" disabled={pending || status === "approved"} onClick={() => onDecide("approved")}>Setujui</Button>
        <Button variant="quiet" disabled={pending || status === "rejected"} onClick={() => onDecide("rejected")}>Tolak</Button>
        <Button variant="quiet" disabled={pending || status === "draft"} onClick={() => onDecide("draft")}>Kembalikan ke draft</Button>
        <span className="flex-1" />
        <Button variant="quiet" small onClick={onPrev}>&larr; Sebelumnya</Button>
        <Button variant="quiet" small onClick={onNext}>Berikutnya &rarr;</Button>
      </div>
    </m.article>
  );
}
