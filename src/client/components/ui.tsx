import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { m, useReducedMotion } from "motion/react";
import { Link, type LinkProps } from "react-router-dom";
import type { ExamProfile } from "@shared/domain/types";
import { easeOut, springSnap, springSoft, springStamp } from "../lib/motion";
import { sourceLabel } from "../lib/format";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

type Variant = "primary" | "quiet" | "bar";
interface BtnProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"> {
  variant?: Variant;
  small?: boolean;
  /** Di layar ujian pelepasan memakai spring-snap (tanpa pantulan), di tempat lain spring-soft. */
  exam?: boolean;
}
const variantClass: Record<Variant, string> = { primary: "btn-primary", quiet: "btn-quiet", bar: "btn-bar" };
const tapDown = { y: 1, scale: 0.98, transition: { duration: 0.07, ease: easeOut } };

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { variant = "primary", small, exam, className, children, type = "button", ...rest }, ref,
) {
  return (
    <m.button
      ref={ref}
      type={type}
      whileTap={rest.disabled ? undefined : tapDown}
      transition={exam ? springSnap : springSoft}
      className={cx("btn", variantClass[variant], small && "btn-small", className)}
      {...rest}
    >
      {children}
    </m.button>
  );
});

/** Tautan bergaya tombol. Tekan lewat CSS (translate dan scale) karena elemennya <a>, bukan <button>. */
export function LinkButton({ variant = "quiet", small, className, ...rest }: LinkProps & { variant?: Variant; small?: boolean }) {
  return <Link className={cx("btn btn-press", variantClass[variant], small && "btn-small", className)} {...rest} />;
}

export function Coupon({ children, active, className, as: Tag = "section", ...rest }: {
  children: ReactNode; active?: boolean; className?: string; as?: "section" | "div" | "li" | "article";
} & Record<string, unknown>) {
  return <Tag className={cx("coupon", active && "coupon-active", className)} {...rest}>{children}</Tag>;
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="label">{label}</div>
      <div className="field-value">{children}</div>
    </div>
  );
}

type Tone = "pass" | "fail" | "muted";
const toneClass: Record<Tone, string> = { pass: "", fail: "stamp-fail", muted: "stamp-muted" };

/** Cap. Mendarat dengan spring-stamp; dengan reduced motion langsung tampil. Hanya untuk hasil dan bank soal. */
export function Stamp({ children, tone = "pass", size = 18, delay = 0, land = true, className }: {
  children: ReactNode; tone?: Tone; size?: number; delay?: number; land?: boolean; className?: string;
}) {
  const reduce = useReducedMotion();
  const animate = land && !reduce;
  return (
    <m.span
      className={cx("stamp", toneClass[tone], className)}
      style={{ fontSize: size }}
      initial={animate ? { opacity: 0, scale: 1.5 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={animate ? { ...springStamp, delay } : { duration: 0 }}
    >
      {children}
    </m.span>
  );
}

export function SourceTag({ profile, className }: { profile: Pick<ExamProfile, "formatSource" | "verified2026" | "sourceNote">; className?: string }) {
  return (
    <details className={cx("text-xs text-muted", className)}>
      <summary className="cursor-pointer select-none">
        <span className="cond font-semibold uppercase tracking-wider">Sumber</span>{" "}
        {sourceLabel(profile)}
      </summary>
      <p className="mt-1 max-w-[68ch] leading-snug">{profile.sourceNote}</p>
    </details>
  );
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mt-8 mb-4 md:mt-12">
      <h1 className="cond text-[28px] font-semibold leading-tight tracking-tight">{children}</h1>
      {sub ? <p className="mt-1 max-w-[68ch] text-muted">{sub}</p> : null}
    </div>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-12 text-muted">
      <span aria-hidden className="spin inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent" />
      {label}
    </div>
  );
}

export function ErrorNote({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return (
    <div role="alert" className="coupon my-4 flex flex-wrap items-center gap-3 p-4" style={{ ["--perf" as string]: "var(--red)" }}>
      <span className="text-jet font-semibold">Gagal</span>
      <span className="flex-1">{children}</span>
      {onRetry ? <Button variant="quiet" small onClick={onRetry}>Coba lagi</Button> : null}
    </div>
  );
}

export function Count({ n, className }: { n: number | string; className?: string }) {
  return <span className={cx("num tabular-nums", className)}>{n}</span>;
}
