import type { Language } from "@/lib/localization";
import type { LevelSpec, QuizQuestion } from "@/types/game";
import lessonEnglish from "@/locales/en-lessons.json";
import legacyEnglish from "@/locales/en-legacy.json";

// 合併新、舊題庫的英譯。同一原文重複時採用新版題庫的譯文。
const translations: Readonly<Record<string, string>> = { ...legacyEnglish, ...lessonEnglish };
// 依原始物件快取譯文，避免重繪時反覆走訪相同的題目、圖表與報告。
const englishObjects = new WeakMap<object, unknown>();

function toEnglish(value: unknown): unknown {
  if (typeof value === "string") return Object.hasOwn(translations, value) ? translations[value] : value;
  if (Array.isArray(value)) return value.map(toEnglish);
  if (value && typeof value === "object") {
    const cached = englishObjects.get(value);
    if (cached) return cached;
    const localized = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toEnglish(item)]));
    englishObjects.set(value, localized);
    return localized;
  }
  return value;
}

export function localizeQuestion(question: QuizQuestion, language: Language): QuizQuestion {
  return language === "en" ? toEnglish(question) as QuizQuestion : question;
}

export function localizeLevel(level: LevelSpec, language: Language): LevelSpec {
  return language === "en" ? toEnglish(level) as LevelSpec : level;
}

