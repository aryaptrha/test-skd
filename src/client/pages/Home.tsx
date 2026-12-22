import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { m } from "motion/react";
import type { Attempt, ExamProfile } from "@shared/domain/types";
import { Button, Coupon, ErrorNote, Field, LinkButton, PageTitle, SourceTag, Spinner } from "../components/ui";
import { useAttempts, useProfile } from "../lib/queries";
import { describeError } from "../lib/api";
import { startAndOpen } from "../lib/session";
import { formatClock, formatDate } from "../lib/time";
import { maxScore, scoringLabel } from "../lib/format";
import { tBase } from "../lib/motion";
import { useDocumentTitle } from "../lib/hooks";

export function Home() {
  useDocumentTitle("SKD Lab");
  const profile = useProfile();
  const attempts = useAttempts();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const running = attempts.data?.attempts.find((a) => a.status === "in_progress" && a.endsAt > Date.now() + (attempts.data?.serverNow ? attempts.data.serverNow - Date.now() : 0));
  const recent = (attempts.data?.attempts ?? []).filter((a) => a.status === "finished").slice(0, 3);

  const start = async () => {
    if (!profile.data || busy) return;
    setBusy(true); setErr(null);
    try {
      const id = await startAndOpen({ profileId: profile.data.id, mode: "simulasi" });
      void qc.invalidateQueries({ queryKey: ["attempts"] });
      navigate(`/ujian/${id}`);
    } catch (e) {
      setErr(describeError(e));
      setBusy(false);
    }
  };

  if (profile.isLoading) return <Spinner label="Memuat profil ujian..." />;
  if (profile.error || !profile.data) return <ErrorNote onRetry={() => void profile.refetch()}>{describeError(profile.error)}</ErrorNote>;
  const p = profile.data;
  const totalQ = p.components.reduce((n, c) => n + c.questionCount, 0);
  const totalMax = p.components.reduce((n, c) => n + maxScore(p, c.id), 0);

  return (
    <div>
      <PageTitle sub="Simulasi penuh memakai komposisi, waktu, dan ambang dari profil di bawah ini.">Simulasi SKD</PageTitle>

      {running ? <ResumeNotice attempt={running} onOpen={() => navigate(`/ujian/${running.id}`)} /> : null}

      <m.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={tBase}>
        <Coupon active className="p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="label">Profil ujian</div>
              <h2 className="cond text-[24px] font-semibold leading-tight">{p.label}</h2>
            </div>
            <Button variant="primary" onClick={start} disabled={busy} className="min-h-12 px-8 text-[18px]">
              {busy ? "Menyiapkan soal..." : "Mulai simulasi"}
            </Button>
          </div>

          <div className="field-row mt-5 flex-wrap gap-y-3">
            <Field label="Waktu"><span className="num inline">{p.durationMinutes}</span> menit</Field>
            <Field label="Jumlah soal"><span className="num inline">{totalQ}</span></Field>
            <Field label="Skor maksimal"><span className="num inline">{totalMax}</span></Field>
            <Field label="Ambang kumulatif"><span className="num inline">{p.cumulativeThreshold}</span></Field>
          </div>

          <ThresholdTable profile={p} />
          <SourceTag profile={p} className="mt-4" />
          {err ? <p role="alert" className="mt-4 font-semibold text-jet">{err}</p> : null}
        </Coupon>
      </m.div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section aria-labelledby="h-latihan">
          <h2 id="h-latihan" className="cond text-[20px] font-semibold">Latihan per komponen</h2>
          <p className="mt-1 max-w-[52ch] text-muted">Pilih TWK, TIU, atau TKP, jumlah soal, dan topik. Pembahasan muncul setelah tiap soal dijawab.</p>
          <div className="mt-3"><LinkButton to="/latihan" variant="quiet">Buka latihan</LinkButton></div>
        </section>
        <section aria-labelledby="h-terakhir">
          <h2 id="h-terakhir" className="cond text-[20px] font-semibold">Percobaan terakhir</h2>
          {attempts.isLoading ? <Spinner label="Memuat..." /> : recent.length === 0 ? (
            <p className="mt-1 text-muted">Belum ada percobaan yang selesai.</p>
          ) : (
            <ul className="mt-2 divide-y divide-soft border-y border-soft">
              {recent.map((a) => <RecentRow key={a.id} a={a} />)}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function ResumeNotice({ attempt, onOpen }: { attempt: Attempt; onOpen: () => void }) {
  const rem = Math.max(0, attempt.endsAt - Date.now());
  return (
    <div className="coupon coupon-active mb-4 flex flex-wrap items-center gap-4 p-4" role="status">
      <div className="flex-1">
        <div className="cond text-[18px] font-semibold">{attempt.mode === "simulasi" ? "Simulasi" : "Latihan"} masih berjalan</div>
        <div className="text-muted">Dimulai {formatDate(attempt.startedAt)}. Sisa waktu sekitar <span className="num inline">{formatClock(rem)}</span>.</div>
      </div>
      <Button variant="primary" onClick={onOpen}>Lanjutkan</Button>
    </div>
  );
}

function RecentRow({ a }: { a: Attempt }) {
  const r = a.result;
  return (
    <li>
      <LinkRow to={`/hasil/${a.id}`}>
        <span className="flex-1">
          <span className="block font-medium">{a.mode === "simulasi" ? "Simulasi" : "Latihan"}</span>
          <span className="text-sm text-muted">{formatDate(a.startedAt)}</span>
        </span>
        {r ? <span className="num cond text-[20px] font-semibold text-carbon">{r.total}</span> : null}
      </LinkRow>
    </li>
  );
}

function LinkRow({ to, children }: { to: string; children: React.ReactNode }) {
  return <Link to={to} className="flex items-center gap-3 px-1 py-2.5 hover:bg-wash">{children}</Link>;
}

function ThresholdTable({ profile }: { profile: ExamProfile }) {
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full min-w-[520px] text-left">
        <caption className="sr-only">Komposisi dan ambang tiap komponen</caption>
        <thead>
          <tr className="label border-b border-rule">
            <th className="py-1.5 pr-4 font-semibold">Komponen</th>
            <th className="py-1.5 pr-4 text-right font-semibold">Soal</th>
            <th className="py-1.5 pr-4 text-right font-semibold">Ambang</th>
            <th className="py-1.5 pr-4 text-right font-semibold">Maks</th>
            <th className="py-1.5 font-semibold">Cara menilai</th>
          </tr>
        </thead>
        <tbody>
          {profile.components.map((c) => (
            <tr key={c.id} className="border-b border-soft">
              <th scope="row" className="py-2 pr-4 text-left font-normal">
                <span className="cond text-[17px] font-semibold">{c.id.toUpperCase()}</span>{" "}
                <span className="text-muted">{c.label}</span>
              </th>
              <td className="num py-2 pr-4">{c.questionCount}</td>
              <td className="num field-value py-2 pr-4">{c.threshold}</td>
              <td className="num py-2 pr-4">{maxScore(profile, c.id)}</td>
              <td className="py-2 text-[15px] text-muted">{scoringLabel(profile, c.id)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
