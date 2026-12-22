import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { m } from "motion/react";
import { springSnap, tBase } from "../lib/motion";
import { setPref, useThemePref, type ThemePref } from "../lib/theme";
import { MOCK } from "../lib/api";
import { cx } from "./ui";

const NAV = [
  { to: "/", label: "Beranda", end: true },
  { to: "/latihan", label: "Latihan" },
  { to: "/riwayat", label: "Riwayat" },
  { to: "/bank", label: "Bank soal" },
];

const THEMES: { id: ThemePref; label: string }[] = [
  { id: "auto", label: "Otomatis" },
  { id: "light", label: "Terang" },
  { id: "dark", label: "Gelap" },
];

export function Shell() {
  const loc = useLocation();
  const pref = useThemePref();
  const seg = "/" + (loc.pathname.split("/")[1] ?? "");
  // Riwayat dan hasil satu kelompok: berpindah di antaranya tidak memuat ulang area utama, supaya baris riwayat bisa menjadi kepala tiket.
  const top = seg === "/hasil" ? "/riwayat" : seg;
  return (
    <div className="min-h-dvh">
      <header className="bg-navy text-[#fbfaf6]">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-8 gap-y-1 px-4 md:px-6">
          <Link to="/" className="cond py-3 text-[22px] font-bold tracking-tight">SKD Lab</Link>
          <nav aria-label="Utama" className="flex flex-1 flex-wrap gap-1">
            {NAV.map((n) => {
              const active = n.end ? loc.pathname === "/" : top === n.to;
              return (
                <NavLink
                  key={n.to} to={n.to} end={n.end}
                  className={cx("relative px-3 py-4 text-[15px] font-medium", active ? "text-white" : "text-[#b9c0d4] hover:text-white")}
                  aria-current={active ? "page" : undefined}
                >
                  {n.label}
                  {active ? (
                    <m.span layoutId="nav-ink" transition={springSnap} className="absolute inset-x-3 bottom-0 h-[3px] bg-[#fbfaf6]" />
                  ) : null}
                </NavLink>
              );
            })}
          </nav>
          <div role="group" aria-label="Tema" className="flex items-center gap-1 py-2 text-[13px]">
            {THEMES.map((t) => (
              <button
                key={t.id} type="button" onClick={() => setPref(t.id)} aria-pressed={pref === t.id}
                className={cx("cond rounded-[2px] px-2 py-1 font-semibold", pref === t.id ? "bg-[#fbfaf6] text-[#14254f]" : "text-[#b9c0d4] hover:text-white")}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {MOCK ? (
          <div className="bg-hl text-center text-xs font-semibold text-[#101b36]">Data contoh: API tiruan aktif, tidak tersambung ke server</div>
        ) : null}
      </header>
      <m.main
        key={top}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tBase}
        className="mx-auto max-w-[1180px] px-4 pb-24 md:px-6"
      >
        <Outlet />
      </m.main>
    </div>
  );
}
