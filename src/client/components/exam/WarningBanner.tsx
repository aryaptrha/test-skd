import { useEffect } from "react";
import { AnimatePresence, m } from "motion/react";
import { useExam } from "../../store/exam";
import { tBase, tBaseOut } from "../../lib/motion";

export function WarningBanner() {
  const minutes = useExam((s) => s.warning);
  const dismiss = useExam((s) => s.dismissWarning);
  useEffect(() => {
    if (minutes === null) return;
    const t = setTimeout(dismiss, 8000);
    return () => clearTimeout(t);
  }, [minutes, dismiss]);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[68px] z-40 flex justify-center px-4" aria-live="assertive" role="alert">
      <AnimatePresence>
        {minutes !== null ? (
          <m.div
            key={minutes}
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0, transition: tBase }} exit={{ opacity: 0, transition: tBaseOut }}
            className="floating pointer-events-auto flex items-center gap-4 px-4 py-3"
          >
            <span className="cond text-[18px] font-semibold">
              Sisa waktu <span className="num inline">{minutes}</span> menit
            </span>
            <button type="button" onClick={dismiss} className="cond rounded-[2px] border border-rule px-3 py-1 text-[14px] font-semibold hover:bg-wash">
              Mengerti
            </button>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
