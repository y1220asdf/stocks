# 白股精 — AI × 股市學習遊戲

依據團隊企劃書《白股精_AI Duolingo 遊戲開發》與 Figma V3 設計稿開發的台股新手闖關學習網站（Next.js + TypeScript）。

## 快速啟動

```bash
npm install
npm run dev
```

啟動後於瀏覽器開啟 `http://localhost:3000`。

- **課堂展示全解鎖模式**：在網址後方加上 `?demo`（即 `http://localhost:3000/?demo`），即可直接解鎖 L1～L5 所有關卡（方便直接展示 L4、L5 投顧報告閱讀題）。

## 串接學校 Anthropic AI API

預設端口已設定為：`https://www.myai168.com/nccu/api/anthropic`

拿到 API Key 後有兩種設定方式（擇一即可）：

1. **寫入 `.env.local`（推薦）**：
   打開專案根目錄的 `.env.local`，將 Key 填入：
   ```env
   ANTHROPIC_BASE_URL=https://www.myai168.com/nccu/api/anthropic
   ANTHROPIC_API_KEY=你的_API_KEY
   ANTHROPIC_MODEL=claude-sonnet-4-20250514
   ```
   儲存後重啟 `npm run dev`。
2. **直接在網頁介面貼上**：
   點擊網站右上角導覽列的 **「AI 設定」** 按鈕，貼上 API Key 並點擊「測試連線」→「儲存設定」即可立即生效。

### AI 功能位置
- **AI 助教「小白」解惑**：每題作答後展開「看完整解析 ↓」（或在錯題紀錄展開解析），可一鍵請小白「舉個生活例子」、「為什麼其他選項錯？」，或自由輸入問題追問。
- **AI 即時出題加練**：在學習地圖點開任一關卡的「關卡介紹」側邊欄，點擊 **「AI 即時出題加練」**，即可由 AI 依該關卡主題動態生成全新四選一題目。

## 題庫結構與修改位置

內建完整 5 關 × 5 題（共 25 題，含名詞白話小卡、L2/L3 圖表題、L4/L5 投顧報告切片與黃框答案標示），位於：

- `src/data/curriculum.ts`
