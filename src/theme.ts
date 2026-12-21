import { useEffect, useState } from "react";

export type Theme = "dark" | "light";

const KEY = "kassa-theme";
const listeners = new Set<(t: Theme) => void>();

function read(): Theme {
  try {
    return localStorage.getItem(KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

let current: Theme = read();

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* brauzer saqlashga ruxsat bermasa ham rejim ishlaydi */
  }
}

// Sahifa ochilishi bilan tanlangan rejim qo'llanadi
apply(current);

export function setTheme(theme: Theme) {
  current = theme;
  apply(theme);
  listeners.forEach((l) => l(theme));
}

export function useTheme() {
  const [theme, setLocal] = useState<Theme>(current);

  useEffect(() => {
    const listener = (t: Theme) => setLocal(t);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    theme,
    toggle: () => setTheme(current === "dark" ? "light" : "dark"),
  };
}
