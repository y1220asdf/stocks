import uiEnglish from "@/locales/en-ui.json";

export type Language = "zh-Hant" | "en";
type Value = string | number;

// 繁中原文同時是字典鍵。英譯缺漏時沿用原文，再代入各語言共用的參數。
export function translate(language: Language, key: string, ...values: Value[]) {
  const message = Object.hasOwn(uiEnglish, key) ? (uiEnglish as Record<string, string>)[key] : key;
  const text = language === "en" ? message : key;
  return text.replace(/\{(\d+)\}/g, (match, index) => String(values[Number(index)] ?? match));
}
