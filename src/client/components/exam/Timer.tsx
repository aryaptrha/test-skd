import { memo, useEffect, useState } from "react";
import { useExam } from "../../store/exam";
import { dueWarning, formatClock, remainingMs } from "../../lib/time";

function read(): number {
  const s = useExam.getState();
  return s.attempt ? remainingMs(s.attempt.endsAt, s.serverOffset) : 0;
}

/** Timer terpisah: state-nya lokal, jadi halaman soal tidak render ulang tiap detik (DECISIONS butir 24). Tidak dianimasikan. */
export const Timer = memo(function Timer() {
  const [text, setText] = useState(() => formatClock(read()));
  useEffect(() => {
    const tick = () => {
      const s = useExam.getState();
      if (!s.attempt || s.status === "idle") return;
      const rem = remainingMs(s.attempt.endsAt, s.serverOffset);
      const label = formatClock(rem);
      setText((p) => (p === label ? p : label));
      if (s.status === "finished" || s.status === "finishing") return;
      const total = s.attempt.endsAt - s.attempt.startedAt;
      // Peringatan hanya untuk ambang yang masuk akal bagi durasi percobaan ini (latihan singkat tidak diperingatkan "10 menit").
      const marks = (s.profile?.ui.warnAtMinutes ?? []).filter((m) => total > m * 60_000);
      const due = dueWarning(rem, marks, s.warned);
      if (due !== null) s.markWarned(due);
      if (rem <= 0 && !s.expired) {
        s.markExpired();
        void s.finish(true);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, []);
  return (
    <span
      role="timer"
      aria-live="off"
      aria-label="Sisa waktu"
      className="cond text-[26px] font-semibold leading-none tabular-nums sm:text-[32px]"
      style={{ fontVariantNumeric: "tabular-nums", minWidth: "4.6ch", textAlign: "right", display: "inline-block" }}
    >
      {text}
    </span>
  );
});
