import { memo, useMemo } from "react";
import { m } from "motion/react";
import { useExam } from "../../store/exam";
import { springSnap } from "../../lib/motion";
import { cx } from "../ui";

interface CellProps {
  n: number; i: number; answered: boolean; flagged: boolean; current: boolean; touch: boolean; onGo: (i: number) => void;
}

const Cell = memo(function Cell({ n, i, answered, flagged, current, touch, onGo }: CellProps) {
  const status = [answered ? "terjawab" : "kosong", flagged ? "ragu-ragu" : null].filter(Boolean).join(", ");
  return (
    <button
      type="button"
      className={cx("cell", touch && "cell-touch")}
      data-answered={answered}
      data-flagged={flagged}
      aria-current={current ? "step" : undefined}
      aria-label={`Soal ${n}, ${status}${current ? ", sedang dibuka" : ""}`}
      onClick={() => onGo(i)}
    >
      {n}
      {current ? (
        <m.span
          layoutId="cell-ring"
          transition={springSnap}
          aria-hidden
          className="pointer-events-none absolute -inset-[3px] z-10 rounded-[3px] border-[2.5px] border-carbon"
        />
      ) : null}
    </button>
  );
});

export function Legend({ className }: { className?: string }) {
  const item = (cls: string, attrs: Record<string, string>, text: string, ring?: boolean) => (
    <li className="flex items-center gap-1.5">
      <span className={cx("cell !h-[18px] w-[18px] flex-none", cls)} {...attrs}>
        {ring ? <span aria-hidden className="absolute -inset-[3px] rounded-[3px] border-2 border-carbon" /> : null}
      </span>
      {text}
    </li>
  );
  return (
    <ul className={cx("flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted", className)} aria-label="Arti tanda pada nomor">
      {item("", { "data-answered": "false" }, "Kosong")}
      {item("", { "data-answered": "true" }, "Terjawab")}
      {item("", { "data-flagged": "true" }, "Ragu-ragu")}
      {item("", { "data-answered": "false" }, "Sedang dibuka", true)}
    </ul>
  );
}

/** Tiga kupon (satu per komponen) berisi grid nomor. Hanya sel yang berubah yang render ulang. */
export const NumberPanel = memo(function NumberPanel({ cols, touch, onPicked }: { cols: number | "fit"; touch?: boolean; onPicked?: () => void }) {
  const questions = useExam((s) => s.questions);
  const answers = useExam((s) => s.answers);
  const index = useExam((s) => s.index);
  const profile = useExam((s) => s.profile);
  const goTo = useExam((s) => s.goTo);

  const groups = useMemo(() => {
    const out: { id: string; items: { i: number; id: string }[] }[] = [];
    questions.forEach((q, i) => {
      let g = out[out.length - 1];
      if (!g || g.id !== q.component) { g = { id: q.component, items: [] }; out.push(g); }
      g.items.push({ i, id: q.id });
    });
    return out;
  }, [questions]);

  const go = (i: number) => { goTo(i); onPicked?.(); };
  const activeComponent = questions[index]?.component;

  return (
    <div className="flex flex-col gap-3">
      {groups.map((g) => {
        const label = profile?.components.find((c) => c.id === g.id)?.label ?? g.id.toUpperCase();
        const done = g.items.filter((it) => answers[it.id]?.choice).length;
        const active = g.id === activeComponent;
        return (
          <section key={g.id} className={cx("coupon", active && "coupon-active")} aria-label={`Komponen ${g.id.toUpperCase()}`}>
            <div className="flex items-baseline justify-between gap-2 px-2 pt-2 pb-1.5">
              <h3 className="label !text-ink">
                {g.id.toUpperCase()} <span className="!text-muted normal-case tracking-normal font-medium">{label}</span>
              </h3>
              <span className="num cond text-[14px] font-semibold">{done}<span className="text-muted">/{g.items.length}</span></span>
            </div>
            <div
              className="grid gap-[2px] px-2 pb-2"
              style={{ gridTemplateColumns: cols === "fit" ? "repeat(auto-fill, minmax(40px, 1fr))" : `repeat(${cols}, minmax(0, 1fr))`, gap: touch ? 4 : 2 }}
            >
              {g.items.map((it) => {
                const a = answers[it.id];
                return (
                  <Cell
                    key={it.id} n={it.i + 1} i={it.i}
                    answered={!!a?.choice} flagged={!!a?.flagged} current={it.i === index}
                    touch={!!touch} onGo={go}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
});
