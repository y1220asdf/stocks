"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { translate, type Language } from "@/lib/localization";

const STORAGE_KEY = "baigujing_language";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, ...values: (string | number)[]) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "zh-Hant",
  setLanguage: () => {},
  t: (key, ...values) => translate("zh-Hant", key, ...values),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  // 伺服器與瀏覽器首次渲染都用繁中，等掛載後再套用上次選擇的語言。
  const [language, setLanguageState] = useState<Language>("zh-Hant");

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "en") setLanguageState("en");
    } catch {
      // Language is available for the current session when storage is disabled.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === "en"
      ? "Stocklingo — Stock Market Learning Game"
      : "白股精 — AI × 股市學習遊戲";
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage(next) {
      setLanguageState(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Keep the selected language in memory.
      }
    },
    t: (key, ...values) => translate(language, key, ...values),
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSelect() {
  const { language, setLanguage } = useLanguage();
  return (
    <select
      className="language-select"
      aria-label={language === "en" ? "Language" : "網站語言"}
      value={language}
      onChange={(event) => setLanguage(event.target.value === "en" ? "en" : "zh-Hant")}
    >
      <option value="zh-Hant" lang="zh-Hant">繁體中文</option>
      <option value="en" lang="en">English</option>
    </select>
  );
}
