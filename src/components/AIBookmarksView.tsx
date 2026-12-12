"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { useState } from "react";
import { removeAIBookmark, useAIBookmarks } from "@/lib/aiBookmarks";
import { getQuestionById } from "@/data/curriculum";
import { localizeQuestion } from "@/data/localizedCurriculum";

const dateOptions = { dateStyle: "medium", timeStyle: "short" } as const;
const dateFormats = { "zh-Hant": new Intl.DateTimeFormat("zh-TW", dateOptions), en: new Intl.DateTimeFormat("en", dateOptions) };

export function AIBookmarksView({ onGoMap }: { onGoMap: () => void }) {
  const { t, language } = useLanguage();
  const bookmarks = useAIBookmarks();
  const [error, setError] = useState<string | null>(null);

  function handleRemove(id: string) {
    try {
      removeAIBookmark(id);
      setError(null);
    } catch {
      setError(t("無法移除書籤，請確認瀏覽器允許儲存資料後再試。"));
    }
  }

  return (
    <main className="ai-bookmarks">
      <h1>{t("AI 書籤")}</h1>
      {error && <p className="bookmark-error" role="alert">{error}</p>}
      {bookmarks.length === 0 ? (
        <div className="ai-bookmarks-empty">
          <p>{t("還沒有收藏。向小白發問後，點回覆下方的「加入書籤」即可收藏。")}</p>
          <button type="button" className="v3-btn v3-btn--primary v3-btn--default" onClick={onGoMap}>
            {t("前往學習地圖")}
          </button>
        </div>
      ) : (
        <ul className="ai-bookmarks-list">
          {bookmarks.map((bookmark) => {
            // 題庫找得到原題就依目前語言顯示。AI 臨時出題則沿用收藏時保存的題幹。
            const question = getQuestionById(bookmark.questionId);
            const stem = question ? localizeQuestion(question, language).stem : bookmark.questionStem;
            return (
            <li key={bookmark.id}>
              <article className="ai-bookmark-card">
                <div className="ai-bookmark-header">
                  <time dateTime={bookmark.savedAt}>{dateFormats[language].format(new Date(bookmark.savedAt))}</time>
                  <button
                    type="button"
                    className="v3-btn v3-btn--secondary v3-btn--small"
                    aria-label={t("移除書籤：{0}", bookmark.prompt)}
                    onClick={() => handleRemove(bookmark.id)}
                  >
                    {t("移除書籤")}
                  </button>
                </div>
                <p className="ai-bookmark-question">{t("題目：")}{stem}</p>
                <h2>{bookmark.prompt}</h2>
                <p className="ai-reply-text">{bookmark.answer}</p>              </article>
            </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
