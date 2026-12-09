import uiEnglish from "@/locales/en-ui.json";

export type Language = "zh-Hant" | "en";
type Value = string | number;

export function translate(language: Language, key: string, ...values: Value[]) {
  const message = Object.hasOwn(uiEnglish, key) ? (uiEnglish as Record<string, string>)[key] : key;
  const text = language === "en" ? message : key;
  return text.replace(/\{(\d+)\}/g, (match, index) => String(values[Number(index)] ?? match));
}
