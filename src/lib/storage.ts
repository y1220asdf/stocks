import { GameProgress } from "@/types/game";
import { translate, type Language } from "@/lib/localization";

const STORAGE_KEY = "baigujing_v3_progress";
const AI_CONFIG_KEY = "baigujing_v3_ai_config";

export interface LocalAIConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export const DEFAULT_AI_BASE_URL = "https://www.myai168.com/nccu/api/anthropic";
export const DEFAULT_AI_MODEL = "claude-haiku-4-5";

export const INITIAL_PROGRESS: GameProgress = {
  highScores: {},
  clearedLevels: [],
  wrongLog: [],
  streakDays: 0,
  lastStudyDate: null,
  todayGain: 0,
  todayGainDate: null,
};

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function loadProgress(): GameProgress {
  if (typeof window === "undefined") return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    // 補齊舊存檔缺少的欄位。今日漲幅只沿用同一天的數值。
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    const today = getTodayDateStr();
    return {
      highScores: parsed.highScores ?? {},
      clearedLevels: parsed.clearedLevels ?? [],
      wrongLog: Array.isArray(parsed.wrongLog) ? parsed.wrongLog : [],
      streakDays: typeof parsed.streakDays === "number" ? parsed.streakDays : 0,
      lastStudyDate: parsed.lastStudyDate ?? null,
      todayGain: parsed.todayGainDate === today ? (parsed.todayGain ?? 0) : 0,
      todayGainDate: parsed.todayGainDate === today ? today : null,
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function saveProgress(progress: GameProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function clearProgress(): GameProgress {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return INITIAL_PROGRESS;
}

/**
 * 學習股價規則（依 Figma 交接說明）：
 * 各關「已通關（>=80分）」最高分加總。未通關不計入。
 */
export function computeStockPrice(progress: GameProgress): number {
  let total = 0;
  for (const lvl of [1, 2, 3, 4, 5] as const) {
    const score = progress.highScores[lvl] ?? 0;
    if (progress.clearedLevels.includes(lvl) && score >= 80) {
      total += score;
    }
  }
  return total;
}

export function formatRelativeTime(isoString: string, language: Language = "zh-Hant"): string {
  const t = (key: string, ...values: number[]) => translate(language, key, ...values);
  try {
    const added = new Date(isoString);
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfAdded = new Date(added.getFullYear(), added.getMonth(), added.getDate());
    const diffDays = Math.round(
      (startOfToday.getTime() - startOfAdded.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays <= 0) return t("今天");
    if (diffDays === 1) return t("1 天前");
    return t("{0} 天前", diffDays);
  } catch {
    return t("今天");
  }
}

export function loadLocalAIConfig(): LocalAIConfig {
  if (typeof window === "undefined") {
    return {
      apiKey: "",
      baseUrl: DEFAULT_AI_BASE_URL,
      model: DEFAULT_AI_MODEL,
    };
  }
  try {
    const raw = window.localStorage.getItem(AI_CONFIG_KEY);
    if (!raw) {
      return {
        apiKey: "",
        baseUrl: DEFAULT_AI_BASE_URL,
        model: DEFAULT_AI_MODEL,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalAIConfig>;
    return {
      apiKey: parsed.apiKey ?? "",
      baseUrl: parsed.baseUrl || DEFAULT_AI_BASE_URL,
      model: parsed.model || DEFAULT_AI_MODEL,
    };
  } catch {
    return {
      apiKey: "",
      baseUrl: DEFAULT_AI_BASE_URL,
      model: DEFAULT_AI_MODEL,
    };
  }
}

export function saveLocalAIConfig(cfg: LocalAIConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}
