import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion } from "motion/react";
import type { AnswerState, ExamProfile, ExamQuestion, OptionKey } from "@shared/domain/types";
import { OptionRow, Stem } from "../QuestionView";
import { Button, cx } from "../ui";
import { humanizeTopic } from "../../lib/format";
import { useExam } from "../../store/exam";
import { api, ApiError, describeError, type ReviewItem } from "../../lib/api";
import { tBase } from "../../lib/motion";

function FlagIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="flex-none">
      <path
        d="M4 2.5h10v13l-5-3.2-5 3.2z" strokeWidth="1.8" strokeLinejoin="miter" stroke="currentColor"
        style={{ fill: filled ? "currentColor" : "transparent", transition: "fill 120ms cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
    </svg>
  );
}

export function QuestionCard({
  q, index, total, answer, profile, pressedKey, mode, review, onChoose, onFlag, onPrev, onNext, locked,
}: {
  q: ExamQuestion; index: number; total: number; answer?: AnswerState; profile: ExamProfile; pressedKey: OptionKey | null;
  mode: "simulasi" | "latihan"; review?: ReviewItem; onChoose: (k: OptionKey | undefined) => void; onFlag: () => void;
  onPrev: () => void; onNext: () => void; locked: boolean;
}) {
  const reduce = useReducedMotion();
  const comp = profile.components.find((c) => c.id === q.component);
  const flagged = !!answer?.flagged;
  const figural = q.options.every((o) => !!o.svg);
  const [revealErr, setRevealErr] = useState<string | null>(null);
  const attemptId = useExam((s) => s.attemptId);
  const setReview = useExam((s) => s.setReview);
  const choice = answer?.choice;
  const requested = useRef<string>("");

  // Mode latihan: pembahasan muncul begitu soal dijawab (butuh POST /reveal dari server).
  useEffect(() => {
    if (mode !== "latihan" || !choice || review || !attemptId) return;
    const key = `${q.id}:${attemptId}`;
    if (requested.current === key) return;
    requested.current = key;
    setRevealErr(null);
    api.reveal(attemptId, q.id).then(setReview).catch((e) => {
      requested.current = "";
      const gone = e instanceof ApiError && (e.status === 404 || e.status === 405);
      setRevealErr(gone ? "unsupported" : describeError(e));
    });
  }, [mode, choice, review, attemptId, q.id, setReview]);

  const maxW = review?.weights ? Math.max(...Object.values(review.weights).map((n) => n ?? 0)) : undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3 pt-3 md:px-8 md:pt-4">
        <div className="field-row mb-3 items-end">
          <div><div className="label">Soal</div><div className="field-value">{index + 1}<span className="text-muted"> / {total}</span></div></div>
          <div><div className="label">Komponen</div><div className="field-value">{q.component.toUpperCase()}</div></div>
          <div className="min-w-0"><div className="label">Topik</div><div className="field-value truncate text-[17px]" style={{ fontWeight: 500 }}>{humanizeTopic(q.topic)}</div></div>
          {flagged ? <div className="hidden sm:block"><div className="label">Tanda</div><div className="field-value text-[17px]">Ragu-ragu</div></div> : null}
        </div>

        <m.div key={q.id} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={tBase}>
          <Stem q={q} />
        </m.div>

        <div
          role="group" aria-label="Pilihan jawaban" key={`o-${q.id}`}
          className={cx("mt-4 max-w-[820px] gap-2", figural ? "grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5" : "flex flex-col")}
        >
          {q.options.map((o, i) => (
            <OptionRow
              key={o.key} opt={o}
              state={{ chosen: choice === o.key, isKey: !!review && review.correct === o.key, weight: review?.weights?.[o.key], maxWeight: maxW }}
              onClick={locked ? undefined : () => onChoose(o.key)}
              pressed={pressedKey === o.key}
              delay={reduce ? 0 : Math.min(i, 4) * 0.025}
              animate={!reduce}
              showText={!o.svg}
              stacked={figural}
            />
          ))}
        </div>
        {choice && !locked ? (
          <button type="button" className="mt-3 text-[14px] text-muted underline underline-offset-2 hover:text-ink" onClick={() => onChoose(undefined)}>
            Kosongkan jawaban
          </button>
        ) : null}

        {mode === "latihan" && choice ? (
          <section className="coupon mt-4 max-w-[820px] p-4" aria-live="polite">
            {review ? (
              <>
                <div className="label">Pembahasan</div>
                <p className="mt-1 text-[16px] leading-relaxed">
                  {q.component === "tkp"
                    ? <>Jawabanmu bernilai <strong className="num inline">{review.weights?.[choice] ?? 0}</strong> dari <strong className="num inline">{maxW}</strong>. </>
                    : review.correct === choice ? <>Jawabanmu benar ({review.correct}). </> : <>Jawabanmu salah. Kuncinya {review.correct}. </>}
                </p>
                <p className="mt-2 max-w-[68ch] whitespace-pre-line leading-relaxed">{review.explanation}</p>
                {review.reference ? <p className="mt-2 text-sm text-muted">Rujukan: {review.reference}</p> : null}
              </>
            ) : revealErr ? (
              <p className="text-sm text-muted">
                {revealErr === "unsupported"
                  ? "Server belum menyediakan pembahasan per soal. Pembahasan lengkap ada di halaman hasil setelah latihan selesai."
                  : `Pembahasan belum bisa dimuat sekarang (${revealErr}). Pembahasan lengkap ada di halaman hasil setelah latihan selesai.`}
              </p>
            ) : (
              <p className="text-sm text-muted">Memuat pembahasan...</p>
            )}
          </section>
        ) : null}
      </div>

      <div className="flex flex-none items-center gap-2 border-t border-soft px-3 py-3 md:px-8">
        <Button variant="quiet" exam onClick={onPrev} disabled={index === 0} aria-keyshortcuts="ArrowLeft" aria-label="Soal sebelumnya" className="px-3 sm:px-[18px]">
          <span aria-hidden>&larr;</span><span className="hidden sm:inline">Sebelumnya</span>
        </Button>
        {profile.ui.flagForReview ? (
          <Button variant="quiet" exam onClick={onFlag} aria-pressed={flagged} aria-keyshortcuts="R" className={cx(flagged && "!bg-hl !border-hl !text-[#101b36]")}>
            <FlagIcon filled={flagged} /> Ragu-ragu
          </Button>
        ) : null}
        <div className="hidden flex-1 text-right text-[13px] text-muted xl:block">
          <span className="kbd">1</span>-<span className="kbd">5</span> atau <span className="kbd">A</span>-<span className="kbd">E</span> pilih,{" "}
          <span className="kbd">&larr;</span> <span className="kbd">&rarr;</span> pindah, <span className="kbd">R</span> ragu
        </div>
        <div className="flex-1 xl:hidden" />
        <Button variant="primary" exam onClick={onNext} disabled={index >= total - 1} aria-keyshortcuts="ArrowRight">
          Berikutnya <span aria-hidden>&rarr;</span>
        </Button>
      </div>
      <span className="sr-only" aria-live="polite">{comp ? `Komponen ${comp.label}` : ""}</span>
    </div>
  );
}
