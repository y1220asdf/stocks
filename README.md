# 白股精 — AI × 股市學習遊戲

依據團隊企劃書《白股精_AI Duolingo 遊戲開發》與 Figma V3 設計稿開發的台股新手闖關學習網站（Next.js + TypeScript）。

## 快速啟動

```bash
npm install
npm run dev
```

若是從 GitHub 取得專案，可用 `npm ci` 依鎖定檔安裝依賴。啟動後於瀏覽器開啟 [本機網站](http://localhost:3000/)。

- **課堂展示全解鎖模式**：開啟 [全關卡展示模式](http://localhost:3000/?demo)，即可直接解鎖 L1～L5 所有關卡（方便直接展示 L4、L5 投顧報告閱讀題）。

## 安裝和離線使用

```bash
npm run build
npm start
```

PWA 在正式版本啟用。電腦可用 `http://localhost:3000` 驗證，手機請開啟以 HTTPS 部署的網址。
Chrome 或 Edge 可透過網址列的安裝圖示或「安裝白股精」按鈕安裝。iPhone 或 iPad 可在 Safari 的分享選單選「加入主畫面」。

第一次請在線上開啟網站，等瀏覽器完成離線快取。之後可離線開啟網站、完成內建題目、查看解析和複習錯題。進度儲存在目前裝置。AI 助教、即時出題和 AI 連線測試需要網路。

## 串接學校 Anthropic AI API

預設端口已設定為：`https://www.myai168.com/nccu/api/anthropic`

拿到 API Key 後有兩種設定方式（擇一即可）：

1. **寫入 `.env.local`（推薦）**：
   參考專案根目錄的 [`.env.example`](.env.example)，在 `.env.local` 填入 Key：
   ```env
   ANTHROPIC_BASE_URL=https://www.myai168.com/nccu/api/anthropic
   ANTHROPIC_API_KEY=你的_API_KEY
   ANTHROPIC_MODEL=claude-haiku-4-5
   ```
   儲存後重啟 `npm run dev`。
2. **直接在網頁介面貼上**：
   點擊網站右上角導覽列的 **「AI 設定」** 按鈕，貼上 API Key 並點擊「測試連線」→「儲存設定」即可立即生效。

### AI 功能位置
- **AI 助教「小白」解惑**：每題作答後展開「看完整解析 ↓」（或在錯題紀錄展開解析），可一鍵請小白「舉個生活例子」、「為什麼其他選項錯？」，或自由輸入問題追問。
- **AI 即時出題加練**：在學習地圖點開任一關卡的「關卡介紹」側邊欄，點擊 **「AI 即時出題加練」**，即可由 AI 依該關卡主題動態生成全新四選一題目。

## 題庫結構與修改位置

內建完整 5 關 × 5 題（共 25 題，含名詞白話小卡、L2/L3 圖表題、L4/L5 投顧報告切片與黃框答案標示），位於：

- [目前闖關題庫](src/data/updatedQuestions.ts)放置題幹、選項、答案與解析。
- [關卡資料與題庫查詢](src/data/curriculum.ts)包含關卡設定，並保留舊題供錯題紀錄與書籤回查。

## 從哪裡開始讀

| 想了解的功能 | 建議閱讀順序 |
| --- | --- |
| 闖關、計分和錯題 | 先看[首頁與遊戲流程](src/app/page.tsx)如何切換畫面、保存進度，再看[答題與結算](src/components/QuizAndSummaryView.tsx)及[錯題複習](src/components/WrongLogView.tsx)。 |
| AI 助教和書籤 | 從[共用元件的 `AITutorBox`](src/components/SharedPrimitives.tsx)追蹤提問送出流程，再看[伺服器端 AI 路由](src/app/api/ai/route.ts)與[書籤儲存](src/lib/aiBookmarks.ts)。 |
| 雙語切換 | 從[語言切換元件](src/components/LanguageProvider.tsx)看語言如何保存，再對照[介面翻譯](src/lib/localization.ts)和[題庫翻譯](src/data/localizedCurriculum.ts)。 |
| RWD 和 PWA | 從[全站樣式](src/app/globals.css)看手機導覽與版面斷點，再看[PWA 安裝與離線提示](src/components/PwaControls.tsx)及[離線快取](public/sw.js)。 |

## 更新紀錄

這次更新涵蓋行動版操作、PWA 離線使用、AI 書籤、繁中與英文介面，以及新版題庫。完整專案位於此儲存庫根目錄。

### 這次的更新

- **響應式版面**涵蓋學習地圖、答題畫面、投顧報告和錯題紀錄。低於 600px 時，導覽收進手機右上角的三條線圖示，點開後從右側滑出。平板與電腦直接顯示導覽按鈕。
- **PWA 安裝與離線使用**支援主畫面安裝與離線快取。首次在線上完成快取後，可離線開啟內建關卡、解析、錯題和 AI 書籤。AI 助教與即時出題需要連線。
- **AI 書籤**可從助教回覆下方的收藏按鈕加入。在書籤頁可以回看原題、提問及完整回覆，也能移除收藏。書籤儲存在目前瀏覽器。
- **AI 助教追問**會以當前題目為主回答繁中或英文的相關問題。學生表示看不懂時，小白會從題幹和選項開始拆解。遇到明確離題或要求提供個股買賣建議時，小白會簡短回覆並帶回題目。
- **繁中與英文切換**可從頁首操作，英文版名稱為 Stocklingo。25 題的題幹、選項、提示、解析、圖表和報告會隨語言切換。作答中的選擇和上次使用的語言也會保留。
- **新版題庫與圖表**依課程文件更新 5 關共 25 題，將行情、K 線、財務圖表和投顧報告融入原有樣式，並校正題庫中的答案與算式。先前儲存的錯題仍能開啟原題複習。
- **原字型離線載入**隨專案提供 jf 開源粉圓、Noto Sans TC、Space Grotesk 和 JetBrains Mono。字型授權檔位於 [`public/fonts/`](public/fonts/)。

### 最新功能總覽

1. **AI 書籤**：可收藏 AI 助教的回覆，並在 AI 書籤頁回看原題、提問及完整回答。
2. **雙語選擇**：可在繁體中文與英文之間切換，英文版名稱為 Stocklingo。
3. **RWD 與 PWA**：已確認手機、平板及電腦的響應式版面可使用，也可將網站安裝到主畫面。完成首次快取後，內建關卡與學習紀錄可離線開啟。
4. **題庫更新**：已更新五個關卡共 25 題，包含題幹、選項、提示及解析。
5. **AI 助教回答範圍**：設定為婉拒與投資學習無關或涉及投機的提問，例如索取明牌、預測短期漲跌，或要求個股買賣指示，並引導使用者回到當前題目。
