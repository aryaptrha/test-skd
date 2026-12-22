import { AnimatePresence, m } from "motion/react";
import { useExam, type SyncState } from "../../store/exam";
import { tFast } from "../../lib/motion";

function Icon({ state }: { state: SyncState }) {
  // Titik -> putaran -> centang. Gagal: tanda seru. Bentuknya berbeda, bukan hanya warna.
  return (
    <span className="relative inline-flex h-4 w-4 items-center justify-center" aria-hidden>
      <AnimatePresence initial={false} mode="popLayout">
        <m.span
          key={state}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={tFast}
          className="inline-flex"
        >
          {state === "synced" ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg>
          ) : state === "syncing" ? (
            <span className="spin inline-block h-3 w-3 rounded-full border-2 border-current border-t-transparent" />
          ) : state === "pending" ? (
            <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-current" />
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v6M7 11v1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" /></svg>
          )}
        </m.span>
      </AnimatePresence>
    </span>
  );
}

export function SyncStatus() {
  const sync = useExam((s) => s.sync);
  const count = useExam((s) => s.dirty.length);
  const text =
    sync === "synced" ? "Tersimpan"
    : sync === "syncing" ? "Menyimpan"
    : sync === "pending" ? `Menunggu kirim (${count})`
    : `Gagal menyimpan (${count})`;
  return (
    <div className="flex items-center gap-1.5 text-[13px] sm:gap-2 sm:text-[14px]" style={{ color: sync === "failed" ? "var(--bar-alert)" : undefined }}>
      <Icon state={sync} />
      <span role="status" aria-live="polite" className="cond font-semibold">{text}</span>
      {sync === "failed" ? (
        <button
          type="button"
          onClick={() => { void useExam.getState().flushNow(); }}
          className="cond rounded-[2px] border border-current px-2 py-0.5 text-[13px] font-semibold hover:bg-white/10"
        >
          Coba lagi
        </button>
      ) : null}
    </div>
  );
}
