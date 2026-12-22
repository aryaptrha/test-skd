import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { m } from "motion/react";
import type { OptionKey } from "@shared/domain/types";
import { api, describeError, type AttemptPayload } from "../lib/api";
import { loadCachedStatic, countByComponent, useExam } from "../store/exam";
import { openAttemptInStore } from "../lib/session";
import { useDocumentTitle, useMediaQuery } from "../lib/hooks";
import { Button, ErrorNote, Spinner } from "../components/ui";
import { Timer } from "../components/exam/Timer";
import { SyncStatus } from "../components/exam/SyncStatus";
import { NumberPanel, Legend } from "../components/exam/NumberPanel";
import { QuestionCard } from "../components/exam/QuestionCard";
import { FinishDialog, FINISH_SURFACE } from "../components/exam/FinishDialog";
import { WarningBanner } from "../components/exam/WarningBanner";
import { MapSheet } from "../components/exam/MapSheet";
import { springSnap } from "../lib/motion";

const KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

export function Exam() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const status = useExam((s) => s.status);
  const attemptId = useExam((s) => s.attemptId);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const st = useExam.getState();
    if (st.attemptId === id && st.status !== "idle") return;
    setLoadErr(null);
    (async () => {
      try {
        const p = await openAttemptInStore(() => api.getAttempt(id));
        if (cancelled) return;
        if (p.attempt.status === "finished") navigate(`/hasil/${id}`, { replace: true });
      } catch (e) {
        if (cancelled) return;
        // Tanpa jaringan: lanjutkan dari salinan lokal (soal, profil, jawaban) selama waktunya belum habis.
        const cached = loadCachedStatic(id);
        if (cached && cached.attempt.status === "in_progress") {
          const payload: AttemptPayload = {
            attempt: cached.attempt, serverNow: Date.now() + cached.serverOffset, questions: cached.questions, answers: [],
          };
          useExam.getState().init(payload, cached.profile, cached.serverOffset);
          return;
        }
        setLoadErr(describeError(e));
      }
    })();
    return () => { cancelled = true; };
  }, [id, navigate, nonce]);

  useEffect(() => {
    if (status === "finished" && attemptId === id) navigate(`/hasil/${id}`, { replace: true });
  }, [status, attemptId, id, navigate]);

  if (loadErr) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <ErrorNote onRetry={() => setNonce((n) => n + 1)}>{loadErr}</ErrorNote>
      </div>
    );
  }
  if (attemptId !== id || status === "idle") {
    return <div className="mx-auto max-w-xl px-4"><Spinner label="Memuat ujian..." /></div>;
  }
  return <ExamScreen />;
}

function ExamScreen() {
  const navigate = useNavigate();
  const attempt = useExam((s) => s.attempt)!;
  const profile = useExam((s) => s.profile)!;
  const questions = useExam((s) => s.questions);
  const answers = useExam((s) => s.answers);
  const index = useExam((s) => s.index);
  const status = useExam((s) => s.status);
  const finishError = useExam((s) => s.finishError);
  const expired = useExam((s) => s.expired);
  const review = useExam((s) => s.review);
  const { goTo, choose, toggleFlag, finish } = useExam.getState();

  const wide = useMediaQuery("(min-width: 1024px)");
  const xl = useMediaQuery("(min-width: 1280px)");
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [pressed, setPressed] = useState<OptionKey | null>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const q = questions[index]!;
  const isSim = attempt.mode === "simulasi";
  useDocumentTitle(`${isSim ? "Simulasi" : "Latihan"} - SKD Lab`);

  const pick = useCallback((k: OptionKey | undefined) => {
    choose(k);
    if (k) {
      setPressed(k);
      clearTimeout(pressTimer.current);
      pressTimer.current = setTimeout(() => setPressed(null), 110);
    }
  }, [choose]);

  useEffect(() => () => clearTimeout(pressTimer.current), []);

  const confirm = profile.ui.confirmFinish;
  const requestFinish = () => {
    if (confirm === "none") void finish();
    else setDialog(true);
  };
  const steps: 1 | 2 = confirm === "two-step" && isSim ? 2 : 1;

  // Keyboard: 1-5 / A-E memilih, panah memindah soal, R menandai ragu-ragu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialog || sheet || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const st = useExam.getState();
      if (st.status !== "ready") return;
      const k = e.key;
      if (/^[1-5]$/.test(k)) { e.preventDefault(); pick(KEYS[Number(k) - 1]); }
      else if (/^[a-eA-E]$/.test(k)) { e.preventDefault(); pick(k.toUpperCase() as OptionKey); }
      else if (k === "ArrowRight") { e.preventDefault(); st.goTo(st.index + 1); }
      else if (k === "ArrowLeft") { e.preventDefault(); st.goTo(st.index - 1); }
      else if (k === "r" || k === "R") { e.preventDefault(); st.toggleFlag(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog, sheet, pick]);

  const doFinish = async () => {
    const ok = await finish();
    if (ok) { setDialog(false); navigate(`/hasil/${attempt.id}`, { replace: true }); }
  };

  const counts = countByComponent(questions, answers);
  const finishing = status === "finishing";
  const blocked = expired && (status === "finishing" || status === "failed");
  const locked = status !== "ready" || expired;
  const rev = review[q.id];

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex-none bg-navy text-[#fbfaf6]">
        <div className="flex h-[60px] items-center gap-2 px-3 sm:gap-3 md:gap-6 md:px-6">
          <div className="min-w-fit flex-1 sm:min-w-0">
            <div className="cond truncate text-[18px] font-semibold leading-tight">
              {isSim ? "Simulasi" : "Latihan"}<span className="hidden sm:inline">{isSim ? " SKD" : ""}</span>
              <span className="hidden font-medium opacity-80 sm:inline"> &middot; Komponen {q.component.toUpperCase()}</span>
            </div>
            <div className="cond text-[13px] leading-tight opacity-80 sm:hidden">
              Soal <span className="num inline">{index + 1}</span> dari <span className="num inline">{questions.length}</span> &middot; {q.component.toUpperCase()}
            </div>
            <div className="hidden text-[13px] leading-tight opacity-80 sm:block">{profile.label}</div>
          </div>
          <SyncStatus />
          <div className="flex items-center gap-1.5">
            <span className="label !text-[#b9c0d4] hidden md:inline">Sisa</span>
            <Timer />
          </div>
          {dialog ? (
            <div className="btn btn-light invisible" aria-hidden>Selesai</div>
          ) : (
            <m.button
              layoutId={FINISH_SURFACE}
              type="button"
              transition={springSnap}
              whileTap={{ y: 1, scale: 0.98, transition: { duration: 0.07 } }}
              className="btn btn-light"
              onClick={requestFinish}
              disabled={locked}
            >
              <m.span layout="position" transition={springSnap}>Selesai</m.span>
            </m.button>
          )}
        </div>
      </header>
      <WarningBanner />

      <div className="flex min-h-0 flex-1">
        <section className="coupon coupon-active m-3 flex min-h-0 min-w-0 flex-1 flex-col md:m-4" aria-label={`Soal ${index + 1}`}>
          {finishError && !dialog ? <p role="alert" className="border-b border-soft px-4 py-2 font-semibold text-jet md:px-8">{finishError}</p> : null}
          <QuestionCard
            key={q.id}
            q={q} index={index} total={questions.length} answer={answers[q.id]} profile={profile}
            pressedKey={pressed} mode={attempt.mode} review={rev}
            onChoose={pick} onFlag={toggleFlag} onPrev={() => goTo(index - 1)} onNext={() => goTo(index + 1)} locked={locked}
          />
        </section>

        {wide ? (
          <aside aria-label="Panel nomor soal" className="flex-none overflow-y-auto py-3 pr-3 md:py-4 md:pr-4" style={{ width: xl ? 456 : 376 }}>
            <NumberPanel cols={xl ? 15 : 10} />
            <Legend className="mt-3 px-1" />
          </aside>
        ) : null}
      </div>

      {!wide ? (
        <div className="flex-none border-t border-rule bg-coupon px-3 py-2">
          <div className="flex items-center gap-3">
            <ul className="flex flex-1 gap-3" aria-label="Terjawab per komponen">
              {profile.components.map((c) => {
                const n = counts[c.id];
                if (!n) return null;
                return (
                  <li key={c.id} className={`coupon flex-1 px-2 py-1 text-center ${q.component === c.id ? "coupon-active" : ""}`}>
                    <span className="label !text-ink">{c.id.toUpperCase()}</span>{" "}
                    <span className="num cond inline font-semibold">{n.answered}<span className="text-muted">/{n.total}</span></span>
                  </li>
                );
              })}
            </ul>
            <Button variant="quiet" small onClick={() => setSheet(true)}>Peta soal</Button>
          </div>
        </div>
      ) : null}
      {!wide ? <MapSheet open={sheet} onClose={() => setSheet(false)} /> : null}

      <FinishDialog
        open={dialog} steps={steps} questions={questions} answers={answers} profile={profile}
        busy={finishing} error={finishError} onCancel={() => setDialog(false)} onConfirm={doFinish}
      />

      {blocked ? <ExpiredNotice failed={status === "failed"} error={finishError} /> : null}
    </div>
  );
}

function ExpiredNotice({ failed, error }: { failed: boolean; error: string | null }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="scrim absolute inset-0" aria-hidden />
      <div role="alertdialog" aria-modal="true" aria-labelledby="exp-title" className="floating relative w-full max-w-[420px] p-6">
        <h2 id="exp-title" className="cond text-[24px] font-semibold">Waktu habis</h2>
        {failed ? (
          <>
            <p className="mt-2">Jawabanmu tersimpan di perangkat ini, tetapi hasil belum terkirim ke server. {error ? <span className="font-semibold text-jet">{error}</span> : null}</p>
            <div className="mt-5 flex justify-end">
              <Button variant="primary" onClick={() => { void useExam.getState().finish(true); }}>Kirim ulang</Button>
            </div>
          </>
        ) : (
          <p className="mt-2 flex items-center gap-3"><span aria-hidden className="spin inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent" />Mengirim jawaban dan menghitung skor...</p>
        )}
      </div>
    </div>
  );
}
