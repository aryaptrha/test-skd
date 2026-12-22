import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { m } from "motion/react";
import { Button, Coupon, ErrorNote, PageTitle, Spinner } from "../components/ui";
import { useProfile } from "../lib/queries";
import { describeError } from "../lib/api";
import { startAndOpen } from "../lib/session";
import { humanizeTopic } from "../lib/format";
import { springSnap } from "../lib/motion";
import { useDocumentTitle } from "../lib/hooks";

const PRESETS = [5, 10, 20, 30];

export function Practice() {
  useDocumentTitle("Latihan - SKD Lab");
  const profile = useProfile();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [component, setComponent] = useState<string>("");
  const [topic, setTopic] = useState<string>("");
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const p = profile.data;
  const compId = component || p?.components[0]?.id || "";
  const comp = useMemo(() => p?.components.find((c) => c.id === compId), [p, compId]);

  if (profile.isLoading) return <Spinner label="Memuat profil ujian..." />;
  if (profile.error || !p || !comp) return <ErrorNote onRetry={() => void profile.refetch()}>{describeError(profile.error)}</ErrorNote>;

  const start = async () => {
    setBusy(true); setErr(null);
    try {
      const id = await startAndOpen({ profileId: p.id, mode: "latihan", component: comp.id, topic: topic || undefined, count });
      void qc.invalidateQueries({ queryKey: ["attempts"] });
      navigate(`/ujian/${id}`);
    } catch (e) {
      setErr(describeError(e));
      setBusy(false);
    }
  };

  return (
    <div>
      <PageTitle sub="Satu komponen, jumlah soal sesukamu. Setelah menjawab sebuah soal, pembahasannya langsung muncul.">Latihan</PageTitle>
      <Coupon active className="max-w-[760px] p-5 md:p-6">
        <fieldset>
          <legend className="label mb-2">Komponen</legend>
          <div className="relative flex flex-wrap gap-2" role="radiogroup" aria-label="Komponen">
            {p.components.map((c) => {
              const on = c.id === comp.id;
              return (
                <button
                  key={c.id} type="button" role="radio" aria-checked={on}
                  onClick={() => { setComponent(c.id); setTopic(""); }}
                  className="relative min-h-11 flex-1 basis-[180px] border border-rule px-4 py-2 text-left"
                >
                  {on ? <m.span layoutId="practice-comp" transition={springSnap} className="absolute inset-0 border-2 border-carbon bg-wash" aria-hidden /> : null}
                  <span className="relative block">
                    <span className="cond text-[20px] font-semibold">{c.id.toUpperCase()}</span>
                    <span className="block text-sm text-muted">{c.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="topic" className="label mb-1 block">Topik</label>
            <select
              id="topic" value={topic} onChange={(e) => setTopic(e.target.value)}
              className="min-h-11 w-full rounded-[2px] border border-rule bg-coupon px-3 text-[16px]"
            >
              <option value="">Semua topik</option>
              {comp.topics.map((t) => <option key={t} value={t}>{humanizeTopic(t)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="count" className="label mb-1 block">Jumlah soal</label>
            <div className="flex gap-2">
              <input
                id="count" type="number" inputMode="numeric" min={1} max={comp.questionCount * 2} value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(200, Math.floor(Number(e.target.value) || 1))))}
                className="num min-h-11 w-24 rounded-[2px] border border-rule bg-coupon px-3 text-[18px]"
              />
              <div className="flex flex-wrap gap-1" role="group" aria-label="Jumlah cepat">
                {PRESETS.map((n) => (
                  <Button key={n} variant="quiet" small aria-pressed={count === n} onClick={() => setCount(n)} className={count === n ? "!border-carbon !bg-wash" : ""}>
                    {n}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm text-muted">
          Waktu mengikuti jumlah soal dan dihitung server. Soal diambil dari bank soal yang sudah disetujui.
        </p>
        {err ? <p role="alert" className="mt-3 font-semibold text-jet">{err}</p> : null}
        <div className="mt-5">
          <Button variant="primary" onClick={start} disabled={busy} className="min-h-12 px-8 text-[17px]">
            {busy ? "Menyiapkan soal..." : `Mulai latihan ${comp.id.toUpperCase()}`}
          </Button>
        </div>
      </Coupon>
    </div>
  );
}
