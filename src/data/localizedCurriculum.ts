import type { Language } from "@/lib/localization";
import type { LevelSpec, QuizQuestion } from "@/types/game";
import lessonEnglish from "@/locales/en-lessons.json";
import legacyEnglish from "@/locales/en-legacy.json";

const translations: Readonly<Record<string, string>> = { ...legacyEnglish, ...lessonEnglish };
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

