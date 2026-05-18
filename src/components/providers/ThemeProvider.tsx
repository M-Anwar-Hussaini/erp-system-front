"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type ThemeContextValue = {
  darkmode: boolean;
  setdarkmode: (value: boolean) => void;
  toggledarkmode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialDark(): boolean {
  if (typeof window === "undefined") return false;
  const stored = localStorage.getItem("darkmode");
  if (stored !== null) return stored === "true";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkmode, setdarkmode] = useState(false);

  useEffect(() => {
    setdarkmode(getInitialDark());
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkmode) root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("darkmode", String(darkmode));
  }, [darkmode]);

  const toggledarkmode = useCallback(
    () => setdarkmode((prev) => !prev),
    [],
  );

  return (
    <ThemeContext.Provider value={{ darkmode, setdarkmode, toggledarkmode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
