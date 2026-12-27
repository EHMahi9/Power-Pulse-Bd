"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { messages, type Locale, type Messages } from "@/lib/i18n/messages";

type Theme = "light" | "dark";

interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  locale: Locale;
  toggleLocale: () => void;
  setLocale: (locale: Locale) => void;
  t: Messages;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("pp_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
      }
      const savedLocale = localStorage.getItem("pp_locale");
      if (savedLocale === "bn" || savedLocale === "en") {
        setLocaleState(savedLocale);
      }
    } catch {
      // Ignore storage access errors in restricted webviews.
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("pp_theme", theme);
    } catch {
      // Ignore storage errors.
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem("pp_locale", locale);
    } catch {
      // Ignore storage errors.
    }
  }, [locale]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));
  const toggleLocale = () => setLocaleState((prev) => (prev === "en" ? "bn" : "en"));
  const setLocale = (next: Locale) => setLocaleState(next);

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          theme,
          toggleTheme,
          locale,
          toggleLocale,
          setLocale,
          t: messages[locale]
        }}
      >
        {children}
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProviders");
  }
  return ctx;
}
