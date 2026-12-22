import { useRef } from "react";
import { AnimatePresence, m } from "motion/react";
import { useFocusTrap } from "../../lib/hooks";
import { tBase, tBaseOut, tSlow, tSlowOut } from "../../lib/motion";
import { Button } from "../ui";
import { Legend, NumberPanel } from "./NumberPanel";

/** Bottom sheet peta soal untuk layar kecil: naik dari tepi bawah. */
export function MapSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open ? <Sheet key="sheet" onClose={onClose} /> : null}</AnimatePresence>;
}

function Sheet({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(true, ref, onClose);
  return (
    <div className="fixed inset-0 z-50">
      <m.div
        className="scrim absolute inset-0" aria-hidden onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1, transition: tBase }} exit={{ opacity: 0, transition: tBaseOut }}
      />
      <m.div
        ref={ref} role="dialog" aria-modal="true" aria-label="Peta soal" tabIndex={-1}
        className="floating absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col"
        initial={{ y: "100%" }} animate={{ y: 0, transition: tSlow }} exit={{ y: "100%", transition: tSlowOut }}
      >
        <div className="flex items-center justify-between border-b border-soft px-4 py-3">
          <h2 className="cond text-[20px] font-semibold">Peta soal</h2>
          <Button variant="quiet" small data-autofocus onClick={onClose}>Tutup</Button>
        </div>
        <div className="overflow-y-auto px-4 py-3">
          <NumberPanel cols="fit" touch onPicked={onClose} />
          <Legend className="mt-3" />
        </div>
      </m.div>
    </div>
  );
}
