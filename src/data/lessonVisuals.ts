import type { StudyVisual } from "@/types/game";

const forecastHeadings = ["財務指標", "2025A", "2026E", "2027E"];
const forecastNote = "A：實際數據　E：預估數據";
const reportLabel = "模擬投顧研究報告";
const researchRisks = [
  "AI 伺服器市場需求低於預期。",
  "主要客戶延後產品訂單。",
  "原物料成本上升，影響毛利率。",
  "同產業競爭加劇，導致產品價格下降。",
];

const starReport: StudyVisual = {
  label: "遠景證券研究部（虛構研究機構）｜2026/12/01",
  title: "星辰科技",
  note: "本報告為虛構教學素材，所有公司、研究機構及財務數據均為模擬，不構成任何投資建議。",
  blocks: [
    {
      kind: "text",
      paragraphs: ["AI 伺服器需求帶動營運成長，新產品有望提升獲利能力"],
    },
    {
      kind: "metrics",
      items: [
        { label: "投資評等", value: "買進", accent: true },
        { label: "目前股價", value: "120 元" },
        { label: "12 個月目標價", value: "180 元" },
        { label: "潛在上漲空間", value: "50%", accent: true },
      ],
    },
    {
      key: "summary",
      kind: "text",
      title: "投資摘要",
      paragraphs: [
        "星辰科技主要從事 AI 伺服器零組件及散熱模組的研發與製造。受惠於全球 AI 基礎建設需求增加，預期公司未來兩年營收與獲利將持續成長。",
        "本研究機構預期新一代高毛利產品將於 2027 年大量出貨，帶動產品組合改善及整體毛利率提升。",
      ],
    },
    {
      key: "forecast",
      kind: "table",
      title: "財務預估",
      headings: forecastHeadings,
      rows: [
        ["營收（億元）", "100", "130", "169"],
        ["營收年增率", "—", "30%", "30%"],
        ["毛利率", "25%", "28%", "32%"],
        ["EPS（元）", "4.0", "6.0", "9.0"],
      ],
      note: forecastNote,
    },
    {
      kind: "plot",
      title: "年度營收（億元）",
      labels: forecastHeadings.slice(1),
      ticks: [0, 50, 100, 150, 200],
      series: [{ label: "營收", values: [100, 130, 169], style: "bar", forecastFrom: 1 }],
      showValues: true,
    },
    {
      key: "valuation",
      kind: "text",
      title: "估值分析",
      paragraphs: [
        "考量 AI 產業成長性及公司新產品的獲利潛力，本研究機構採用 2027 年預估 EPS 9 元，給予 20 倍目標本益比，推算目標價為 180 元。",
        "同產業公司的預估本益比約為 15～25 倍。",
      ],
    },
    {
      key: "risks",
      kind: "text",
      title: "投資風險",
      list: true,
      paragraphs: [
        "AI 伺服器需求可能低於市場預期。",
        "新產品量產時程可能延後。",
        "前兩大客戶占公司營收約 65%，客戶集中度較高。",
        "原物料成本上升可能壓縮毛利率。",
        "市場估值下降可能造成目標本益比下修。",
      ],
    },
  ],
};

export const LESSON_VISUALS: Record<string, StudyVisual> = {
  "L2-Q1": {
    title: "ABC 科技（虛構股票）",
    blocks: [
      { kind: "metrics", items: [{ label: "目前股價", value: "105.00 元　▲ 5.00（5.00%）", accent: true }] },
      { kind: "metrics", items: [
        { label: "開盤價", value: "101.00 元" }, { label: "最高價", value: "108.00 元" },
        { label: "最低價", value: "99.00 元" }, { label: "昨收價", value: "100.00 元" },
        { label: "成交量", value: "12,500 張" },
      ] },
    ],
  },
  "L2-Q2": { title: "台股 K 線示意", blocks: [{ kind: "candles" }] },
  "L2-Q3": {
    title: "單日 K 線圖",
    blocks: [{ kind: "candle-anatomy", open: 95, close: 105, high: 110, low: 90 }],
    note: "採用台灣股市紅漲綠跌的顏色慣例。",
  },
  "L2-Q4": {
    title: "ABC 科技的股價與移動平均線",
    blocks: [{
      kind: "plot",
      title: "股價（元）",
      labels: ["第 1 日", "", "", "", "", "", "", "", "", "第 10 日"],
      ticks: [90, 95, 100, 105, 110, 115],
      series: [
        { label: "收盤價", values: [100, 105, 102, 110, 107, 112, 109, 113, 110, 115], style: "line" },
        { label: "5 日均線", values: [null, null, null, null, 104.8, 107.2, 108, 110.2, 110.2, 111.8], style: "line" },
      ],
    }],
  },
  "L2-Q5": {
    title: "ABC 科技近五日交易資訊",
    blocks: [
      {
        kind: "plot", title: "收盤價（元）", labels: ["週一", "週二", "週三", "週四", "週五"],
        ticks: [100, 105, 110, 115], series: [{ label: "收盤價", values: [100, 105, 108, 110, 115], style: "line" }],
        showValues: true,
      },
      {
        kind: "plot", title: "成交量（張）", labels: ["週一", "週二", "週三", "週四", "週五"],
        ticks: [0, 10000, 20000], series: [{ label: "成交量", values: [5000, 8000, 10000, 15000, 20000], style: "bar" }],
        showValues: true,
      },
    ],
  },
  "L3-Q2": {
    title: "ABC 科技的營收與成本",
    blocks: [
      { kind: "metrics", items: [{ label: "營業收入", value: "200 億元" }, { label: "營業成本", value: "140 億元" }] },
      { kind: "split-bar", total: 200, parts: [{ label: "營業成本 140 億", value: 140 }, { label: "毛利 60 億", value: 60 }] },
    ],
  },
  "L3-Q3": {
    title: "ABC 科技年度財務資訊",
    blocks: [{ kind: "metrics", items: [
      { label: "歸屬普通股股東的淨利", value: "24 億元" },
      { label: "加權平均流通普通股股數", value: "4 億股" },
    ] }],
  },
  "L3-Q4": {
    title: "兩家公司財務資訊比較",
    blocks: [{
      kind: "table", title: "股價與 EPS", headings: ["公司", "目前股價", "年度 EPS"],
      rows: [["A 公司", "120 元", "4 元"], ["B 公司", "200 元", "10 元"]],
    }],
  },
  "L3-Q5": {
    title: "ABC 科技近三年財務表現",
    note: "以上為虛構教學數據。",
    blocks: [
      {
        kind: "plot", title: "年度營收（億元）", labels: ["2023", "2024", "2025"],
        ticks: [0, 50, 100, 150], series: [{ label: "營收", values: [100, 120, 150], style: "bar" }], showValues: true,
      },
      {
        kind: "plot", title: "年度 EPS（元）", labels: ["2023", "2024", "2025"],
        ticks: [0, 2, 4, 6, 8, 10], series: [{ label: "EPS", values: [8, 6, 4], style: "bar" }], showValues: true,
      },
      {
        kind: "table", title: "財務指標比較", headings: ["財務指標", "2023", "2024", "2025"],
        rows: [["營收（億元）", "100", "120", "150"], ["毛利率", "40%", "30%", "20%"], ["EPS（元）", "8", "6", "4"]],
      },
    ],
  },
  "L4-Q1": {
    label: reportLabel, title: "ABC 科技（虛構公司）", highlight: ["rating"],
    blocks: [
      { kind: "metrics", key: "rating", items: [
        { label: "投資評等", value: "買進", accent: true },
        { label: "目前股價", value: "100 元" },
        { label: "目標價", value: "130 元" },
      ] },
      { kind: "text", title: "投資摘要", paragraphs: ["考量 AI 伺服器需求持續成長，以及公司新產品出貨增加，本研究機構給予「買進」評等。"] },
    ],
  },
  "L4-Q2": {
    label: reportLabel, title: "目標價分析", highlight: ["prices"],
    note: "虛線代表分析師的目標價差異，並非實際股價預測路徑。",
    blocks: [
      { kind: "metrics", key: "prices", items: [{ label: "目前股價", value: "100 元" }, { label: "12 個月目標價", value: "130 元" }] },
      {
        kind: "plot", title: "目前股價與目標價（元）", labels: ["目前", "目標"],
        ticks: [100, 110, 120, 130],
        series: [{ label: "目標價差異", values: [100, 130], style: "dashed" }], showValues: true,
      },
    ],
  },
  "L4-Q3": {
    label: reportLabel, title: "ABC 科技財務預估", highlight: ["forecast"],
    blocks: [{
      kind: "table", key: "forecast", title: "財務指標", headings: forecastHeadings, note: forecastNote,
      rows: [["營收（億元）", "100", "120", "150"], ["毛利率", "30%", "32%", "35%"], ["EPS（元）", "5.0", "6.5", "8.0"]],
    }],
  },
  "L4-Q4": {
    label: reportLabel, title: "評價與建議", highlight: ["assumptions"],
    blocks: [
      { kind: "text", paragraphs: ["考量公司未來獲利成長及同產業公司的估值水準，本研究機構採用 2026 年預估 EPS 6.5 元，並給予 20 倍本益比作為目標價計算基礎。"] },
      { kind: "metrics", key: "assumptions", items: [{ label: "2026E EPS", value: "6.5 元" }, { label: "目標本益比", value: "20 倍" }] },
    ],
  },
  "L4-Q5": {
    label: reportLabel, title: "投資風險", highlight: ["risks"],
    blocks: [{ kind: "text", key: "risks", title: "本公司未來營運可能面臨的風險", paragraphs: researchRisks, list: true }],
  },
  "L5-Q1": { ...starReport, highlight: ["forecast"] },
  "L5-Q2": { ...starReport, highlight: ["summary", "forecast"] },
  "L5-Q3": { ...starReport, highlight: ["valuation"] },
  "L5-Q4": { ...starReport, highlight: ["valuation", "risks"] },
  "L5-Q5": { ...starReport, highlight: ["summary", "valuation", "risks"] },
};
