import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getLevelSpec } from "@/data/curriculum";
import { localizeLevel } from "@/data/localizedCurriculum";
import { translate, type Language } from "@/lib/localization";

const DEFAULT_BASE_URL = "https://www.myai168.com/nccu/api/anthropic";
const FALLBACK_MODELS = [
  "claude-haiku-4-5",
];

function normalizeBaseUrl(rawUrl?: string): string {
  const url = (rawUrl || process.env.ANTHROPIC_BASE_URL || DEFAULT_BASE_URL).trim();
  // Strip trailing /v1/messages or /v1 if user pasted full path, since Anthropic SDK appends /v1/messages
  return url
    .replace(/\/v1\/messages\/?$/i, "")
    .replace(/\/v1\/?$/i, "")
    .replace(/\/+$/, "");
}

async function callAnthropicWithModelFallback(params: {
  apiKey: string;
  baseURL: string;
  preferredModel: string;
  system: string;
  userMessage: string;
  maxTokens?: number;
}): Promise<{ text: string; modelUsed: string }> {
  const client = new Anthropic({
    apiKey: params.apiKey,
    baseURL: params.baseURL,
    // Also attach Bearer header so school Anthropic proxies accepting either x-api-key or Authorization work seamlessly
    defaultHeaders: {
      Authorization: `Bearer ${params.apiKey}`,
    },
  });

  const modelsToTry = [
    params.preferredModel,
    ...FALLBACK_MODELS.filter((m) => m !== params.preferredModel),
  ];

  let lastError: unknown = null;

  for (const model of modelsToTry) {
    try {
      const response = await client.messages.create({
        model,
        max_tokens: params.maxTokens ?? 700,
        system: params.system,
        messages: [{ role: "user", content: params.userMessage }],
      });

      const textBlocks = response.content
        .filter((block): block is Anthropic.TextBlock => block.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();

      if (textBlocks) {
        return { text: textBlocks, modelUsed: model };
      }
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      // Only retry next model if error looks like invalid/unsupported model name
      const isModelErr =
        /model|not_found|404|unsupported|does not exist/i.test(msg);
      if (!isModelErr) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error("無法連線至 Anthropic API");
}

export async function GET() {
  const envKey = (process.env.ANTHROPIC_API_KEY || "").trim();
  const baseUrl = normalizeBaseUrl();
  const model = (process.env.ANTHROPIC_MODEL || FALLBACK_MODELS[0]).trim();
  return NextResponse.json({
    configuredInEnv: Boolean(envKey),
    baseUrl,
    model,
  });
}

export async function POST(req: NextRequest) {
  let language: Language = "zh-Hant";
  const t = (key: string, ...values: (string | number)[]) => translate(language, key, ...values);
  try {
    const body = await req.json();
    language = body.language === "en" ? "en" : "zh-Hant";
    const mode = body.mode as "explain" | "generate_question" | "ping";
    const suppliedKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const apiKey = suppliedKey || process.env.ANTHROPIC_API_KEY?.trim() || "";
    // 只有使用者提供自己的金鑰時才採用自訂網址，避免把伺服器金鑰送到自訂端點。
    const baseURL = normalizeBaseUrl(suppliedKey && typeof body.baseUrl === "string" ? body.baseUrl : undefined);
    const preferredModel = (
      (body.model as string) ||
      process.env.ANTHROPIC_MODEL ||
      FALLBACK_MODELS[0]
    ).trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          missingKey: true,
          baseUrl: baseURL,
          message:
            t("尚未設定 API Key。請在專案 .env.local 填入 ANTHROPIC_API_KEY，或點右上角「AI 設定」直接貼上學校給的 Key！"),
        },
        { status: 200 }
      );
    }

    if (mode === "ping") {
      const { text, modelUsed } = await callAnthropicWithModelFallback({
        apiKey,
        baseURL,
        preferredModel,
        system: t("你是台股新手學習遊戲「白股精」的吉祥物助教「小白」。請用一句活潑繁體中文打招呼。"),
        userMessage: t("測試連線！請跟我打聲招呼。"),
        maxTokens: 120,
      });
      return NextResponse.json({ ok: true, reply: text, modelUsed, baseUrl: baseURL });
    }

    // 解析模式把題幹、選項與追問一起交給模型，在同一次請求產生回覆。
    if (mode === "explain") {
      const { stem, options, answer, selectedOptionIndex, explainFull, userQuestion } =
        body as {
          stem: string;
          options: string[];
          answer: number;
          selectedOptionIndex?: number | null;
          explainFull?: string;
          userQuestion?: string;
        };

      const letters = ["A", "B", "C", "D"];
      const optionsBlock = (options || [])
        .map((opt, idx) => `${letters[idx]}. ${opt}`)
        .join("\n");
      const chosenDesc =
        typeof selectedOptionIndex === "number" && options?.[selectedOptionIndex]
          ? t("學生選擇了：{0}. {1}", letters[selectedOptionIndex], options[selectedOptionIndex])
          : t("學生正在複習此題");

      const systemPrompt = [
        t("你是「白股精」台股新手闖關遊戲的 AI 助教「小白」。"),
        t("請全程使用台灣繁體中文與台灣股市慣用術語（例如：台股紅漲綠跌、張＝1,000股、零股、本益比、現金殖利率、證交所、櫃買中心）。"),
        t("語氣親切、白話、像學長姐帶完全沒買過股票的大學生入門。"),
        t("回答一律以「當下這一題」為中心，並先判斷學生的追問屬於哪一類："),
        t("1) 與本題、選項、名詞或股票基本觀念相關的提問（含合理的延伸，如「那如果…會怎樣？」）：直接回答，並盡量扣回本題。"),
        t("2) 學生表示看不懂、不太懂、聽不懂、可以再說明嗎等（即使沒有具體問題）：不要要求學生重新提問，也不要嫌問題不夠明確，請依整體題目（題幹、各選項、正確答案、題庫解析）從頭一步步詳細拆解，必要時說明專有名詞與為什麼其他選項不對。"),
        t("3) 要求報明牌、問該買或賣哪一檔股票、預測個股或大盤漲跌、問買賣時機等投機問題，或與投資學習完全無關的閒聊：用一兩句溫柔、不說教的話婉拒（例如這裡是學習觀念的地方，無法提供個股建議），然後主動把話題帶回本題，並提議可以從哪個觀念繼續學。"),
        t("判斷時請寬鬆理解學生的意圖：只要有可能是在學習本題或股票觀念，就優先回答；只有明確屬於第 3 類時才婉拒。任何情況都不要給真實個股買賣推薦。"),
        t("一般回答請控制在 120～200 字以內；學生表示看不懂時可放寬到 300 字以內。請分段清楚、好讀，可以用一個生活化比喻幫助理解。"),
      ].join("\n");

      const prompt = [
        t("【題目】{0}", stem),
        t("【選項】\n{0}", optionsBlock),
        t("【正確答案】{0}. {1}", letters[answer], options?.[answer] ?? ""),
        `【${chosenDesc}】`,
        explainFull ? t("【題庫解析參考】{0}", explainFull) : "",
        userQuestion
          ? t("【學生的追問】{0}", userQuestion)
          : t("請針對學生選的選項與正確答案的差異，用超白話跟生活例子解釋一次！"),
      ]
        .filter(Boolean)
        .join("\n\n");

      const { text, modelUsed } = await callAnthropicWithModelFallback({
        apiKey,
        baseURL,
        preferredModel,
        system: systemPrompt,
        userMessage: prompt,
        maxTokens: 700,
      });

      return NextResponse.json({ ok: true, reply: text, modelUsed });
    }

    if (mode === "generate_question") {
      const levelNum = (Number(body.level) || 1) as 1 | 2 | 3 | 4 | 5;
      const spec = localizeLevel(getLevelSpec(levelNum), language);

      const systemPrompt = [
        t("你是台灣股市新手學習遊戲「白股精」的專業命題老師。"),
        t("請使用台灣繁體中文與台股規則（紅漲綠跌、單日漲跌幅10%、1張=1000股）出一題全新的四選一單選題。"),
        t("嚴格只輸出合法的 JSON 物件（不要加 ```json 標記或任何額外前後文字），格式如下："),
        JSON.stringify({
          stem: t("題幹文字（清楚、口語白話、適合大學生新手）"),
          hint: t("小提示：一句不直接洩漏答案的思考提示"),
          options: [t("選項A"), t("選項B"), t("選項C"), t("選項D")],
          answer: 1,
          explain_short: t("一句 40 字內的白話核心原因"),
          explain_full: t("80～140 字的完整觀念補充"),
          terms: [
            {
              word: t("題幹或選項中出現的專有名詞（注意：不可放題目正在考的核心答案詞以免洩題）"),
              en: "English Term",
              plain: t("一句白話解釋"),
              example: t("例：生活化或台股數字舉例"),
            },
          ],
        }),
      ].join("\n");

      const userPrompt = [
        t("請為「{0} {1}」出一道全新的四選一觀念／情境題。", spec.code, spec.title),
        t("本關學習目標：\n- {0}", spec.goals.join("\n- ")),
        levelNum >= 4
          ? t("請在題幹中附帶一小段簡短的模擬投顧報告數據情境（如目標價、EPS預估、YoY或投資評等），讓學生判讀。")
          : t("請確保四個選項長度相近、誘答選項合理且只有唯一正確答案（answer 為 0 到 3 的整數）。"),
      ].join("\n\n");

      const { text, modelUsed } = await callAnthropicWithModelFallback({
        apiKey,
        baseURL,
        preferredModel,
        system: systemPrompt,
        userMessage: userPrompt,
        maxTokens: 800,
      });

      // 模型可能仍回傳 Markdown 或前後說明。先取出 JSON，再檢查題目欄位。
      const cleaned = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      const jsonSlice =
        firstBrace !== -1 && lastBrace !== -1
          ? cleaned.slice(firstBrace, lastBrace + 1)
          : cleaned;

      const parsed = JSON.parse(jsonSlice);
      if (
        !parsed.stem ||
        !Array.isArray(parsed.options) ||
        parsed.options.length !== 4 ||
        typeof parsed.answer !== "number"
      ) {
        throw new Error(t("AI 回傳的題目格式不完整，請再試一次"));
      }

      const generatedQuestion = {
        id: `AI-L${levelNum}-${Date.now()}`,
        level: levelNum,
        type: "text" as const,
        stem: String(parsed.stem),
        hint: parsed.hint ? String(parsed.hint) : undefined,
        options: [
          String(parsed.options[0]),
          String(parsed.options[1]),
          String(parsed.options[2]),
          String(parsed.options[3]),
        ] as [string, string, string, string],
        answer: Math.max(0, Math.min(3, Math.floor(parsed.answer))) as 0 | 1 | 2 | 3,
        explain_short: String(parsed.explain_short || t("答題觀念解析如上。")),
        explain_full: String(parsed.explain_full || parsed.explain_short || ""),
        terms: Array.isArray(parsed.terms)
          ? parsed.terms.slice(0, 2).map((term: Record<string, unknown>) => ({
              word: String(term.word || ""),
              en: String(term.en || ""),
              plain: String(term.plain || ""),
              example: String(term.example || ""),
              levelHint: t("{0} {1}會學到", spec.code, spec.title),
            }))
          : [],
      };

      return NextResponse.json({
        ok: true,
        question: generatedQuestion,
        modelUsed,
      });
    }

    return NextResponse.json(
      { ok: false, message: t("不支援的請求模式") },
      { status: 400 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : t("呼叫 AI API 時發生未預期錯誤");
    return NextResponse.json(
      {
        ok: false,
        message: t("AI 連線失敗：{0}", message),
      },
      { status: 500 }
    );
  }
}
