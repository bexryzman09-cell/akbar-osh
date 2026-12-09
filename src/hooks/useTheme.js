import { useSyncExternalStore } from "react";
import "../styles/ak-theme.css";

// Единый источник темы для ВСЕГО сайта: сайт, login/register/forgot, админка.
// Пишет data-theme и class (light/dark) на <html> и запоминает в localStorage.
const KEY = "theme";
const root = typeof document !== "undefined" ? document.documentElement : null;

const fromDom = () => {
  if (!root) return null;
  if (root.dataset.theme === "light" || root.classList.contains("light")) return "light";
  if (root.dataset.theme === "dark" || root.classList.contains("dark")) return "dark";
  return null;
};
const initial = () => {
  try {
    const s = localStorage.getItem(KEY);
    if (s === "light" || s === "dark") return s;
  } catch { /* ignore */ }
  return fromDom() || "dark";
};

let current = initial();
const subs = new Set();
const emit = () => subs.forEach((f) => f());

function apply(t) {
  if (!root) return;
  root.dataset.theme = t;
  root.classList.toggle("light", t === "light");
  root.classList.toggle("dark", t === "dark");
  root.style.colorScheme = t;
}
apply(current);

export function setTheme(t) {
  if (t === current) return;
  current = t;
  apply(t);
  try { localStorage.setItem(KEY, t); } catch { /* ignore */ }
  emit();
}

// если тему поменял другой код (старый переключатель) — подхватываем
if (root && typeof MutationObserver !== "undefined") {
  new MutationObserver(() => {
    const d = fromDom();
    if (d && d !== current) { current = d; try { localStorage.setItem(KEY, d); } catch { /* ignore */ } emit(); }
  }).observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
}
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && (e.newValue === "light" || e.newValue === "dark")) { current = e.newValue; apply(current); emit(); }
  });
}

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => current, () => "dark");
  return { theme, setTheme, toggle: () => setTheme(current === "light" ? "dark" : "light") };
}
