import { useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import type { AnswerState, ExamProfile, ExamQuestion } from "@shared/domain/types";
import { Button } from "../ui";
import { useFocusTrap } from "../../lib/hooks";
import { tSlow, tSlowOut, tBase, tBaseOut, springSnap } from "../../lib/motion";
import { componentCode } from "../../lib/format";

export const FINISH_SURFACE = "finish-surface";

interface Props {
  open: boolean;
  steps: 1 | 2;
  questions: ExamQuestion[];
  answers: Record<string, AnswerState>;
  profile: ExamProfile;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function FinishDialog({ open, steps, questions, answers, profile, busy, error, onCancel, onConfirm }: Props) {
  return (
    <AnimatePresence>
      {open ? (
        <Inner key="finish" steps={steps} questions={questions} answers={answers} profile={profile} busy={busy} error={error} onCancel={onCancel} onConfirm={onConfirm} />
      ) : null}
    </AnimatePresence>
  );
}

function Inner({ steps, questions, answers, profile, busy, error, onCancel, onConfirm }: Omit<Props, "open">) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  useFocusTrap(true, ref, onCancel);

  const rows = useMemo(() => {
    return profile.components.map((c) => {
      const qs = questions.filter((q) => q.component === c.id);
      const answered = qs.filter((q) => answers[q.id]?.choice).length;
      const flagged = qs.filter((q) => answers[q.id]?.flagged).length;
      return { id: c.id, label: c.label, total: qs.length, answered, empty: qs.length - answered, flagged };
    }).filter((r) => r.total > 0);
  }, [questions, answers, profile]);
  const empty = rows.reduce((n, r) => n + r.empty, 0);
  const flagged = rows.reduce((n, r) => n + r.flagged, 0);
  const last = step >= steps;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <m.div
        className="scrim absolute inset-0" aria-hidden onClick={onCancel}
        initial={{ opacity: 0 }} animate={{ opacity: 1, transition: tBase }} exit={{ opacity: 0, transition: tBaseOut }}
      />
      <m.div
        ref={ref} role="dialog" aria-modal="true" aria-labelledby="finish-title" tabIndex={-1}
        className="floating relative w-full max-w-[460px] p-6"
        layoutId={FINISH_SURFACE}
        transition={tSlow}
        exit={{ opacity: 0, transition: tSlowOut }}
      >
        <m.div
          initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { ...tBase, delay: 0.1 } }} exit={{ opacity: 0, transition: { duration: 0.05 } }}
        >
          {step === 1 ? (
            <>
              <h2 id="finish-title" className="cond text-[24px] font-semibold leading-tight">Selesaikan ujian?</h2>
              <p className="mt-2 text-[16px]">
                {empty > 0
                  ? <>Masih ada <strong className="num inline font-semibold">{empty}</strong> soal kosong{flagged > 0 ? <> dan <strong className="num inline font-semibold">{flagged}</strong> soal ragu-ragu</> : null}.</>
                  : flagged > 0
                    ? <>Semua soal terisi. Masih ada <strong className="num inline font-semibold">{flagged}</strong> soal ragu-ragu.</>
                    : <>Semua soal sudah terisi.</>}
              </p>
              <table className="mt-4 w-full text-[15px]">
                <thead>
                  <tr className="label"><th className="py-1 text-left font-semibold">Komponen</th><th className="py-1 text-right font-semibold">Terjawab</th><th className="py-1 text-right font-semibold">Kosong</th><th className="py-1 text-right font-semibold">Ragu</th></tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t border-soft">
                      <td className="cond py-1.5 font-semibold">{componentCode(r.id)}</td>
                      <td className="num py-1.5">{r.answered}/{r.total}</td>
                      <td className="num py-1.5" style={r.empty > 0 ? { fontWeight: 700 } : undefined}>{r.empty}</td>
                      <td className="num py-1.5">{r.flagged}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <>
              <h2 id="finish-title" className="cond text-[24px] font-semibold leading-tight">Yakin selesai sekarang?</h2>
              <p className="mt-2 text-[16px]">
                Setelah ini jawaban tidak bisa diubah lagi dan waktu berhenti.
                {empty > 0 ? <> Soal kosong (<span className="num inline">{empty}</span>) dihitung 0 poin.</> : null}
              </p>
            </>
          )}
          {error ? <p role="alert" className="mt-3 font-semibold text-jet">{error}</p> : null}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="quiet" data-autofocus onClick={step === 2 ? () => setStep(1) : onCancel} disabled={busy}>
              {step === 2 ? "Kembali" : "Lanjut mengerjakan"}
            </Button>
            <Button
              variant="primary"
              disabled={busy}
              onClick={() => (last ? onConfirm() : setStep(2))}
            >
              {busy ? "Mengirim..." : last ? "Ya, selesaikan" : "Lanjut"}
            </Button>
          </div>
        </m.div>
      </m.div>
    </div>
  );
}

export { springSnap };
