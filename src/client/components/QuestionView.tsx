import { m } from "motion/react";
import type { ExamQuestion, OptionKey } from "@shared/domain/types";
import { svgSrc } from "../lib/svg";
import { useResolvedTheme } from "../lib/theme";
import { cx } from "./ui";

export function SvgImg({ svg, alt, className }: { svg: string; alt: string; className?: string }) {
  const theme = useResolvedTheme();
  return <img src={svgSrc(svg, theme)} alt={alt} className={className} draggable={false} />;
}

export function Stem({ q }: { q: ExamQuestion }) {
  return (
    <div>
      <p className="stem whitespace-pre-line">{q.stem}</p>
      {q.stemSvg ? (
        <div className="mt-4 inline-block max-w-full border border-soft p-3">
          <SvgImg svg={q.stemSvg} alt="Gambar soal" className="block h-auto max-h-[200px] w-full max-w-[520px]" />
        </div>
      ) : null}
    </div>
  );
}

export interface OptionState {
  chosen?: boolean;
  isKey?: boolean;
  weight?: number;
  maxWeight?: number;
}

export function OptionRow({
  opt, state = {}, onClick, delay = 0, animate = true, showText = true, disabled, pressed, stacked,
}: {
  opt: ExamQuestion["options"][number];
  state?: OptionState;
  onClick?: () => void;
  delay?: number;
  animate?: boolean;
  /** Teks deskripsi gambar disembunyikan pada soal figural (hanya untuk pembaca layar), kecuali diminta. */
  showText?: boolean;
  disabled?: boolean;
  pressed?: boolean;
  /** Opsi gambar: kunci di atas, gambar di bawah, supaya lima opsi bisa berjajar. */
  stacked?: boolean;
}) {
  const interactive = !!onClick;
  const body = (
    <>
      <span className="opt-key" aria-hidden>{opt.key}</span>
      <span className="min-w-0 flex-1">
        {opt.svg ? (
          <>
            <SvgImg svg={opt.svg} alt={`Pilihan ${opt.key}: ${opt.text}`} className={cx("block h-auto w-full", stacked ? "mx-auto max-h-[104px] max-w-[104px]" : "max-h-[110px] max-w-[140px]")} />
            {showText ? <span className="mt-1 block text-sm text-muted">{opt.text}</span> : null}
          </>
        ) : (
          opt.text
        )}
      </span>
      {(state.chosen || state.isKey || state.weight !== undefined) && !interactive ? (
        <span className="flex flex-none flex-col items-end gap-1">
          {state.chosen ? <span className="tag tag-mine">Jawabanmu</span> : null}
          {state.isKey ? <span className="tag tag-key">Kunci</span> : null}
          {state.weight !== undefined ? (
            <span className="num cond text-sm font-semibold">
              Bobot {state.weight}{state.maxWeight ? ` dari ${state.maxWeight}` : ""}
            </span>
          ) : null}
        </span>
      ) : null}
    </>
  );
  const cls = cx("opt", stacked && "opt-stacked", pressed && "pressed", !interactive && "opt-static", state.isKey && !interactive && "opt-key-mark");
  if (!interactive) {
    return (
      <div className={cls} data-chosen={state.chosen ? "true" : "false"}>
        {body}
      </div>
    );
  }
  return (
    <m.button
      type="button"
      className={cls}
      aria-pressed={!!state.chosen}
      data-chosen={state.chosen ? "true" : "false"}
      aria-keyshortcuts={`${opt.key} ${"ABCDE".indexOf(opt.key) + 1}`}
      data-opt={opt.key}
      disabled={disabled}
      onClick={onClick}
      initial={animate ? { opacity: 0, y: 4 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {body}
    </m.button>
  );
}

export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];
