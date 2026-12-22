import { useMemo } from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion } from "motion/react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { Attempt, ExamProfile } from "@shared/domain/types";
import { ErrorNote, PageTitle, Spinner, Stamp, cx } from "../components/ui";
import { useAttempts, useProfile } from "../lib/queries";
import { describeError } from "../lib/api";
import { formatDate } from "../lib/time";
import { maxScore } from "../lib/format";
import { springSnap, tBase } from "../lib/motion";
import { useDocumentTitle } from "../lib/hooks";

export function History() {
  useDocumentTitle("Riwayat - SKD Lab");
  const attempts = useAttempts();
  const profile = useProfile();
  const reduce = useReducedMotion();

  const list = attempts.data?.attempts ?? [];
  const sims = useMemo(() => list.filter((a) => a.mode === "simulasi" && a.status === "finished" && a.result).sort((a, b) => a.startedAt - b.startedAt), [list]);

  if (attempts.isLoading) return <><PageTitle>Riwayat</PageTitle><Spinner label="Memuat riwayat..." /></>;
  if (attempts.error) return <><PageTitle>Riwayat</PageTitle><ErrorNote onRetry={() => void attempts.refetch()}>{describeError(attempts.error)}</ErrorNote></>;

  return (
    <div>
      <PageTitle sub="Skor tiap simulasi terhadap ambang. Sumbu sama di semua percobaan, garis putus merah adalah ambang.">Riwayat</PageTitle>

      {profile.data && sims.length > 0 ? (
        <section aria-label="Tren skor simulasi" className="grid gap-3 md:grid-cols-3">
          {profile.data.components.map((c) => <TrendCoupon key={c.id} profile={profile.data!} id={c.id} sims={sims} />)}
        </section>
      ) : sims.length === 0 ? (
        <p className="coupon p-4 text-muted">Grafik tren muncul setelah ada simulasi penuh yang selesai.</p>
      ) : null}

      <h2 className="cond mt-10 mb-2 text-[22px] font-semibold">Semua percobaan</h2>
      {list.length === 0 ? (
        <p className="text-muted">Belum ada percobaan. Mulai dari halaman Beranda.</p>
      ) : (
        <ul className="border-t border-rule">
          {list.map((a, i) => (
            <m.li
              key={a.id}
              initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              transition={{ ...tBase, delay: Math.min(i, 5) * 0.025 }}
              className="border-b border-soft"
            >
              <AttemptRow a={a} />
            </m.li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AttemptRow({ a }: { a: Attempt }) {
  const r = a.result;
  const done = a.status === "finished";
  const to = done ? `/hasil/${a.id}` : `/ujian/${a.id}`;
  return (
    <Link to={to} className="relative block hover:bg-wash">
      <m.div layoutId={`ticket-${a.id}`} transition={springSnap} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-1 py-3">
        <div className="min-w-[150px] flex-1">
          <div className="font-medium">{a.mode === "simulasi" ? "Simulasi" : "Latihan"} <span className="text-muted">&middot; <span className="num inline">{a.questionIds.length}</span> soal</span></div>
          <div className="text-sm text-muted">{formatDate(a.startedAt)}</div>
        </div>
        {done && r ? (
          <>
            <div className="flex gap-4" aria-label="Skor per komponen">
              {Object.entries(r.perComponent).map(([id, c]) => (
                <div key={id} className="text-right">
                  <div className="label">{id.toUpperCase()}</div>
                  <div className={cx("num cond text-[18px] font-semibold", a.mode === "simulasi" && !c.passed ? "text-jet" : "text-carbon")}>{c.score}</div>
                </div>
              ))}
              <div className="text-right">
                <div className="label">Total</div>
                <div className="num cond text-[18px] font-semibold">{r.total}</div>
              </div>
            </div>
            {a.mode === "simulasi" ? (
              <div className="w-[140px] text-right"><Stamp tone={r.passedAll ? "pass" : "fail"} size={12} land={false}>{r.passedAll ? "Lolos" : "Di bawah ambang"}</Stamp></div>
            ) : null}
          </>
        ) : (
          <span className="tag">{done ? "Tanpa hasil" : "Belum selesai"}</span>
        )}
      </m.div>
    </Link>
  );
}

function TrendCoupon({ profile, id, sims }: { profile: ExamProfile; id: string; sims: Attempt[] }) {
  const c = profile.components.find((x) => x.id === id)!;
  const max = maxScore(profile, id);
  const data = sims.slice(-12).map((a, i) => ({ n: i + 1, score: a.result?.perComponent[id]?.score ?? 0 }));
  const last = data[data.length - 1]?.score ?? 0;
  const under = last < c.threshold;
  const ticks = [0, Math.round(max / 2), max];
  return (
    <section className="coupon p-4" aria-label={`Tren ${id.toUpperCase()}`}>
      <div className="flex items-baseline justify-between">
        <div className="label !text-ink">{id.toUpperCase()}</div>
        <div className="text-sm text-muted">Ambang <span className="num inline font-semibold text-ink">{c.threshold}</span></div>
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className={cx("num cond text-[32px] font-bold leading-none", under ? "text-jet" : "text-carbon")}>{last}</span>
        <span className="text-sm text-muted">{under ? <>kurang <span className="num inline">{c.threshold - last}</span></> : "di atas ambang"} pada simulasi terakhir</span>
      </div>
      <div className="mt-2 h-[140px]" role="img" aria-label={`Skor ${id.toUpperCase()} dari ${data.length} simulasi terakhir: ${data.map((d) => d.score).join(", ")}. Ambang ${c.threshold}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--rule-soft)" vertical={false} />
            <XAxis dataKey="n" tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={{ stroke: "var(--rule)" }} />
            <YAxis domain={[0, max]} ticks={ticks} width={34} tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={false} />
            <ReferenceLine y={c.threshold} stroke="var(--red)" strokeDasharray="5 4" strokeWidth={2} />
            <Line type="linear" dataKey="score" stroke="var(--carbon)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--carbon)", stroke: "var(--coupon)", strokeWidth: 1 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
