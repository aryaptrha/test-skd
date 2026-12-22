import { useSyncExternalStore } from "react";

export type ThemePref = "auto" | "light" | "dark";
const KEY = "skd:theme";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function getPref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "auto";
  } catch {
    return "auto";
  }
}

export function setPref(p: ThemePref): void {
  try { if (p === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, p); } catch { /* abaikan */ }
  applyPref(p);
  notify();
}

export function applyPref(p: ThemePref): void {
  const el = document.documentElement;
  if (p === "auto") el.removeAttribute("data-theme"); else el.setAttribute("data-theme", p);
}

export function resolveTheme(): "light" | "dark" {
  const a = document.documentElement.getAttribute("data-theme");
  if (a === "light" || a === "dark") return a;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => { listeners.delete(cb); mq.removeEventListener("change", cb); };
}

export function useThemePref(): ThemePref { return useSyncExternalStore(subscribe, getPref, () => "auto"); }
export function useResolvedTheme(): "light" | "dark" { return useSyncExternalStore(subscribe, resolveTheme, () => "light"); }
