export type QuestionType = "text" | "chart" | "report";

export interface GlossaryTerm {
  word: string;
  en: string;
  plain: string;
  example?: string;
  levelHint?: string;
}

export type ReportHighlight =
  | "rating"
  | "price-strip"
  | "price-context"
  | "revenue-summary"
  | "outlook-summary"
  | "thesis"
  | "forecast-column"
  | "forecast-eps"
  | "margin-row"
  | "risk";

export interface ReportFinancialRow {
  metric: string;
  y1: string;
  y2: string;
  y3: string;
}

export interface ReportClippingData {
  broker: string;
  date: string;
  company: string;
  ticker: string;
  sector: string;
  rating: string;
  currentPrice: string;
  targetPrice: string;
  upside: string;
  headline: string;
  summaryPoints: string[];
  tableHeaders: [string, string, string, string];
  tableRows: ReportFinancialRow[];
  riskNote: string;
}

export type ChartVisualSpec =
  | {
      kind: "candle-anatomy";
      open: number;
      close: number;
      high: number;
      low: number;
      caption: string;
    }
  | {
      kind: "five-day-kbar";
      days: {
        label: string;
        open: number;
        close: number;
        high: number;
        low: number;
        volume: number;
        highlight?: boolean;
      }[];
      caption: string;
    }
  | {
      kind: "roe-comparison";
      rows: {
        company: string;
        netIncome: string;
        equity: string;
        eps: string;
        roe: string;
      }[];
      caption: string;
    };

export type StudyVisualBlock = (
  | { kind: "metrics"; items: { label: string; value: string; accent?: boolean }[] }
  | { kind: "text"; title?: string; paragraphs: string[]; list?: boolean }
  | { kind: "table"; title: string; headings: string[]; rows: string[][]; note?: string }
  | { kind: "candles" }
  | { kind: "candle-anatomy"; open: number; close: number; low: number; high: number }
  | { kind: "split-bar"; total: number; parts: { label: string; value: number }[] }
  | {
      kind: "plot";
      title: string;
      labels: string[];
      ticks: number[];
      series: {
        label: string;
        values: (number | null)[];
        style: "line" | "dashed" | "bar";
        forecastFrom?: number;
      }[];
      showValues?: boolean;
    }
) & { key?: string };

export interface StudyVisual {
  title: string;
  label?: string;
  note?: string;
  blocks: StudyVisualBlock[];
  highlight?: string[];
}

export interface QuizQuestion {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  type: QuestionType;
  stem: string;
  hint?: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain_short: string;
  explain_full: string;
  terms: GlossaryTerm[];
  chart?: ChartVisualSpec;
  report?: ReportClippingData;
  studyVisual?: StudyVisual;
  highlight?: ReportHighlight;
}

export interface LevelSpec {
  level: 1 | 2 | 3 | 4 | 5;
  code: "L1" | "L2" | "L3" | "L4" | "L5";
  title: string;
  formatLabel: string;
  goals: [string, string, string];
}

export interface WrongLogEntry {
  questionId: string;
  level: 1 | 2 | 3 | 4 | 5;
  selectedOptionIndex: number;
  selectedOptionText: string;
  addedAt: string; // ISO date string
  status: "pending" | "reviewed";
  reviewedAt?: string;
}

export interface GameProgress {
  highScores: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
  clearedLevels: (1 | 2 | 3 | 4 | 5)[];
  wrongLog: WrongLogEntry[];
  streakDays: number;
  lastStudyDate: string | null; // YYYY-MM-DD
  todayGain: number;
  todayGainDate: string | null; // YYYY-MM-DD
}
