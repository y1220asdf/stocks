"use client";

import { LanguageSelect, useLanguage } from "@/components/LanguageProvider";
import React, { useMemo, useState } from "react";
import { getLevelSpec, getQuestionById } from "@/data/curriculum";
import { localizeLevel, localizeQuestion } from "@/data/localizedCurriculum";
import { formatRelativeTime } from "@/lib/storage";
import { GlossaryTerm, QuizQuestion, WrongLogEntry } from "@/types/game";
import { QuestionStudyVisual } from "./StudyVisual";
import {
  AITutorBox,
  GlossaryPopover,
  Mascot,
  TermHighlightText,
} from "./SharedPrimitives";

/**
 * 08 錯題紀錄列表（含 08e 空狀態、08f 全部解套了！、行內展開解析）
 */
export function WrongLogListView({
  wrongLog,
  onStartReviewQuestion,
  onGoMap,
  onOpenAISettings,
}: {
  wrongLog: WrongLogEntry[];
  onStartReviewQuestion: (questionId: string) => void;
  onGoMap: () => void;
  onOpenAISettings: () => void;
}) {
  const { t, language } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "reviewed">(
    "all"
  );
  const [levelFilter, setLevelFilter] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pendingCount = wrongLog.filter((w) => w.status === "pending").length;
  const reviewedCount = wrongLog.filter((w) => w.status === "reviewed").length;

  const filteredEntries = useMemo(() => {
    return wrongLog.filter((entry) => {
      if (statusFilter !== "all" && entry.status !== statusFilter) return false;
      if (levelFilter !== 0 && entry.level !== levelFilter) return false;
      return Boolean(getQuestionById(entry.questionId));
    });
  }, [wrongLog, statusFilter, levelFilter]);

  const letters = ["A", "B", "C", "D"] as const;

  const showTotalEmpty = wrongLog.length === 0;
  const showAllUnlockedEmpty =
    !showTotalEmpty &&
    pendingCount === 0 &&
    reviewedCount > 0 &&
    statusFilter === "pending";

  return (
    <div
      style={{
        maxWidth: 1280,
        margin: "0 auto",
        padding: "36px var(--wide-gutter) 72px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Title & Filters */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h1
            style={{
              fontFamily: "var(--font-huninn)",
              fontWeight: 400,
              fontSize: 40,
              color: "var(--ink)",
              lineHeight: 1.15,
            }}
          >
            {t("錯題紀錄")}
          </h1>
          <p style={{ fontSize: 14, color: "var(--muted)" }}>
            {t("待複習")} {pendingCount} {t("・ 已複習")} {reviewedCount}
            {wrongLog.length > 0 ? t("　答對一次就會標記為已複習") : ""}
          </p>
        </div>

        {/* Status Segmented Control + Level Select */}
        <div className="wrong-log-filters" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div
            style={{
              display: "inline-flex",
              border: "1.5px solid var(--ink)",
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            {(
              [
                { key: "all", label: t("全部") },
                { key: "pending", label: t("待複習") },
                { key: "reviewed", label: t("已複習") },
              ] as const
            ).map((tab, idx) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  aria-pressed={active}
                  style={{
                    padding: "8px clamp(12px, 3vw, 16px)",
                    fontSize: 14,
                    fontWeight: active ? 700 : 500,
                    backgroundColor: active ? "var(--yellow)" : "transparent",
                    borderRight: idx < 2 ? "1.5px solid var(--ink)" : "none",
                    color: "var(--ink)",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ position: "relative" }}>
            <select
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(Number(e.target.value) as 0 | 1 | 2 | 3 | 4 | 5)
              }
              aria-label={t("篩選關卡")}
              style={{
                appearance: "none",
                WebkitAppearance: "none",
                MozAppearance: "none",
                backgroundColor: "var(--paper)",
                border: "1.5px solid var(--ink)",
                borderRadius: 6,
                padding: "8px 34px 8px 14px",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <option value={0}>{t("全部關卡")}</option>
              <option value={1}>{t("L1 股票基本知識")}</option>
              <option value={2}>{t("L2 股市資訊與交易")}</option>
              <option value={3}>{t("L3 財務指標")}</option>
              <option value={4}>{t("L4 投顧報告基礎")}</option>
              <option value={5}>{t("L5 投顧報告綜合")}</option>
            </select>
            <span
              style={{
                position: "absolute",
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 13,
                pointerEvents: "none",
              }}
            >
              ↓
            </span>
          </div>
        </div>
      </div>

      {/* 08e Empty State: No wrong answers at all */}
      {showTotalEmpty ? (
        <div
          style={{
            minHeight: 460,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            textAlign: "center",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 150,
              lineHeight: 1,
              color: "var(--ink)",
            }}
          >
            0
          </span>
          <h2
            style={{
              fontFamily: "var(--font-huninn)",
              fontWeight: 400,
              fontSize: 28,
              color: "var(--ink)",
            }}
          >
            {t("目前沒有錯題，帳面很乾淨")}
          </h2>
          <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 10 }}>
            {t("答錯的題目會自動收進這裡，答對一次就標記為已複習")}
          </p>
          <button
            type="button"
            onClick={onGoMap}
            className="v3-btn v3-btn--primary v3-btn--default"
          >
            {t("去闖關")}
          </button>
        </div>
      ) : showAllUnlockedEmpty ? (
        /* 08f All Reviewed Empty State */
        <div
          style={{
            minHeight: 420,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-huninn)",
              fontWeight: 400,
              fontSize: 44,
              color: "var(--ink)",
            }}
          >
            {t("全部解套了！")}
          </h2>
          <p style={{ fontSize: 15, color: "var(--muted)", marginBottom: 8 }}>
            {t("已複習的題目都還在，隨時可以回顧")}
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter("reviewed")}
            className="v3-btn v3-btn--secondary v3-btn--default"
          >
            {t("查看已複習題目")}
          </button>
        </div>
      ) : (
        /* Wrong Table */
        <div style={{ width: "100%" }}>
          {/* Table Header */}
          <div className="wrong-log-heading"
            style={{
              borderBottom: "1.5px solid var(--ink)",
              padding: "10px 8px",
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 12,
              fontWeight: 700,
              color: "var(--muted)",
            }}
          >
            <div style={{ width: 64 }}>{t("關卡")}</div>
            <div style={{ flex: 1 }}>{t("題目")}</div>
            <div style={{ width: 210 }}>{t("你的答案")}</div>
            <div style={{ width: 92 }}>{t("加入時間")}</div>
            <div style={{ width: 92 }}>{t("狀態")}</div>
            <div style={{ width: 136, textAlign: "right" }}>​</div>
          </div>

          {filteredEntries.length === 0 ? (
            <div
              style={{
                padding: "48px 16px",
                textAlign: "center",
                color: "var(--muted)",
                fontSize: 15,
              }}
            >
              {t("此篩選條件下沒有符合的題目。")}
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const originalQuestion = getQuestionById(entry.questionId);
              if (!originalQuestion) return null;
              const q = localizeQuestion(originalQuestion, language);
              const chosenOption = q.options[entry.selectedOptionIndex] ?? entry.selectedOptionText;
              const isExpanded = expandedId === entry.questionId;
              const isReviewed = entry.status === "reviewed";
              const chosenLetter =
                letters[entry.selectedOptionIndex] ?? "—";

              return (
                <div key={entry.questionId}>
                  <div className="wrong-log-row"
                    onClick={() =>
                      setExpandedId((prev) =>
                        prev === entry.questionId ? null : entry.questionId
                      )
                    }
                    style={{
                      borderBottom: "1px solid var(--line)",
                      backgroundColor: isExpanded ? "var(--white)" : "transparent",
                      padding: "16px 8px",
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      cursor: "pointer",
                      color: isReviewed ? "var(--muted)" : "var(--ink)",
                    }}
                  >
                    <div
                      style={{
                        width: 64,
                        fontFamily: "var(--font-mono)",
                        fontSize: 14,
                      }}
                    >
                      L{entry.level}
                    </div>

                    <div
                      style={{
                        flex: 1,
                        fontWeight: 500,
                        fontSize: 15,
                      }}
                    >
                      {q.stem}
                    </div>

                    <div
                      style={{
                        width: 210,
                        fontSize: 14,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={`${chosenLetter} ${chosenOption}`}
                    >
                      {chosenLetter} {chosenOption}
                    </div>

                    <div
                      style={{
                        width: 92,
                        fontFamily: "var(--font-mono)",
                        fontSize: 14,
                      }}
                    >
                      {formatRelativeTime(entry.addedAt, language)}
                    </div>

                    <div style={{ width: 92 }}>
                      {isReviewed ? (
                        <span
                          style={{
                            display: "inline-block",
                            border: "1px solid var(--red)",
                            borderRadius: 6,
                            padding: "3px 8px",
                            fontSize: 12,
                            fontWeight: 700,
                            color: "var(--red)",
                          }}
                        >
                          {t("✓ 已複習")}
                        </span>
                      ) : (
                        <span
                          style={{
                            display: "inline-block",
                            border: "1px solid var(--slate)",
                            borderRadius: 6,
                            padding: "3px 8px",
                            fontSize: 12,
                            fontWeight: 700,
                            color: "var(--slate)",
                          }}
                        >
                          {t("待複習")}
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        width: 136,
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: 10,
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!isReviewed ? (
                        <button
                          type="button"
                          onClick={() => onStartReviewQuestion(entry.questionId)}
                          className="v3-btn v3-btn--secondary v3-btn--small"
                        >
                          {t("再答一次")}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId((prev) =>
                              prev === entry.questionId ? null : entry.questionId
                            )
                          }
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: "var(--muted)",
                          }}
                        >
                          {isExpanded ? t("收合解析 ↑") : t("看解析 ↓")}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Inline Explanation */}
                  {isExpanded && (
                    <div
                      className="anim-fade"
                      style={{
                        backgroundColor: "var(--slate-light)",
                        borderBottom: "1px solid var(--line)",
                        padding: "16px 24px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 500,
                            color: "var(--muted)",
                          }}
                        >
                          {t("正確答案")}
                        </span>
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontWeight: 700,
                            fontSize: 14,
                            color: "var(--red)",
                          }}
                        >
                          {letters[q.answer]}
                        </span>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: 14,
                            color: "var(--ink)",
                          }}
                        >
                          {q.options[q.answer]}
                        </span>
                      </div>

                      <p
                        style={{
                          fontSize: 14,
                          lineHeight: 1.6,
                          color: "var(--ink)",
                        }}
                      >
                        {t("簡單說：")}{q.explain_short}
                      </p>
                      <p
                        style={{
                          fontSize: 13.5,
                          lineHeight: 1.6,
                          color: "var(--muted)",
                        }}
                      >
                        <span className="study-explanation">{q.explain_full}</span>
                      </p>

                      <AITutorBox
                        question={q}
                        selectedOptionIndex={entry.selectedOptionIndex}
                        onOpenAISettings={onOpenAISettings}
                      />

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginTop: 4,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedId(null)}
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: "var(--ink)",
                          }}
                        >
                          {t("收合解析 ↑")}
                        </button>

                        {isReviewed && (
                          <button
                            type="button"
                            onClick={() => onStartReviewQuestion(entry.questionId)}
                            className="v3-btn v3-btn--secondary v3-btn--small"
                          >
                            {t("再次練習此題")}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

/**
 * 08b / 08c / 08d 錯題複習作答（選項重新打亂、解套成功／還沒解套、不影響學習股價）
 */
export function WrongReviewQuizView({
  entry,
  question: originalQuestion,
  hasNextPending,
  onMarkReviewed,
  onBackToLog,
  onGoNextPending,
  onOpenAISettings,
}: {
  entry: WrongLogEntry;
  question: QuizQuestion;
  hasNextPending: boolean;
  onMarkReviewed: (questionId: string) => void;
  onBackToLog: () => void;
  onGoNextPending: () => void;
  onOpenAISettings: () => void;
}) {
  const { t, language } = useLanguage();
  const question = localizeQuestion(originalQuestion, language);
  const spec = localizeLevel(getLevelSpec(question.level), language);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [selectedShuffledIdx, setSelectedShuffledIdx] = useState<number | null>(
    null
  );
  const [submitted, setSubmitted] = useState(false);
  const [showFullExplain, setShowFullExplain] = useState(false);
  const [activeTerm, setActiveTerm] = useState<{
    term: GlossaryTerm;
    rect: DOMRect | null;
  } | null>(null);

  // Deterministic/reshufflable option permutation
  const optionOrder = useMemo(() => {
    const items = originalQuestion.options.map((_, origIdx) => origIdx);
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }, [originalQuestion, shuffleSeed]);
  const shuffledOptions = optionOrder.map((origIdx) => ({ origIdx, text: question.options[origIdx] }));

  const correctShuffledIdx = shuffledOptions.findIndex(
    (item) => item.origIdx === question.answer
  );
  const isCorrect = submitted && selectedShuffledIdx === correctShuffledIdx;
  const letters = ["A", "B", "C", "D"] as const;
  const isReportQuestion = question.type === "report" && Boolean(question.report || question.studyVisual);

  function handleSubmit() {
    if (selectedShuffledIdx === null || submitted) return;
    setSubmitted(true);
    if (selectedShuffledIdx === correctShuffledIdx) {
      onMarkReviewed(question.id);
    }
  }

  function handleRetrySame() {
    setSelectedShuffledIdx(null);
    setSubmitted(false);
    setShowFullExplain(false);
    setShuffleSeed((s) => s + 1);
  }

  return (
    <div
      style={{
        minHeight: "var(--screen-height)",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--paper)",
      }}
    >
      {/* Review Header (08b) */}
      <header
        className="session-header"
        style={{
          width: "100%",
          borderBottom: "1.5px solid var(--ink)",
          padding: "14px var(--page-gutter)",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <button
          type="button"
          onClick={onBackToLog}
          style={{
            width: 40,
            height: 40,
            border: "1.5px solid var(--ink)",
            borderRadius: 6,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            fontSize: 16,
          }}
          aria-label={t("回錯題紀錄")}
        >
          ←
        </button>

        <span
          style={{
            backgroundColor: "var(--yellow)",
            border: "1.5px solid var(--ink)",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {t("錯題複習")}
        </span>

        <span className="review-session-level" style={{ fontSize: 14, color: "var(--muted)" }}>
          {spec.code} {spec.title} ・ {t("{0}加入", formatRelativeTime(entry.addedAt, language))}
        </span>

        <div className="session-header-spacer" style={{ flex: 1 }} />

        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          {t("複習不影響學習股價")}
        </span>
        <LanguageSelect />
      </header>

      {/* Main Content */}
      <main
        className="question-layout"
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 1280,
          margin: "0 auto",
          padding: isReportQuestion ? "28px var(--wide-gutter)" : "36px var(--page-gutter)",
          display: "flex",
          justifyContent: isReportQuestion ? "space-between" : "center",
          alignItems: "flex-start",
          gap: 48,
        }}
      >
        {isReportQuestion && (
          <div className="question-report" style={{ flex: "1 1 540px", maxWidth: 592 }}>
            <QuestionStudyVisual key={question.id} question={question} submitted={submitted} />
          </div>
        )}

        <div
          style={{
            width: "100%",
            maxWidth: isReportQuestion ? 480 : 640,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {!submitted && (
            <div
              style={{
                borderLeft: "4px solid var(--yellow)",
                padding: "2px 12px",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-huninn)",
                  fontSize: 14,
                  color: "var(--muted)",
                }}
              >
                {t("選項順序已重新打亂，憑理解作答吧")}
              </p>
            </div>
          )}

          {question.type === "chart" && question.studyVisual && (
            <QuestionStudyVisual question={question} submitted={submitted} />
          )}

          <h2
            style={{
              fontFamily: "var(--font-huninn)",
              fontWeight: 400,
              fontSize: 26,
              lineHeight: 1.4,
              color: "var(--ink)",
            }}
          >
            {question.stem}
          </h2>

          {question.type === "chart" && question.chart && (
            <QuestionStudyVisual question={question} submitted={submitted} />
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {shuffledOptions.map((opt, idx) => {
              let cls = "v3-option";
              let badge: string | null = null;
              if (!submitted) {
                if (selectedShuffledIdx === idx) cls += " v3-option--selected";
              } else {
                if (idx === correctShuffledIdx) {
                  cls += " v3-option--correct";
                  badge = t("✓ 正確答案");
                } else if (idx === selectedShuffledIdx) {
                  cls += " v3-option--wrong";
                  badge = t("✕ 你的選擇");
                }
              }

              return (
                <button
                  key={`${shuffleSeed}-${opt.origIdx}`}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedShuffledIdx(idx)}
                  className={cls}
                >
                  <span
                    className="v3-option__letter"
                    style={{
                      color:
                        submitted && idx === correctShuffledIdx
                          ? "var(--red)"
                          : undefined,
                    }}
                  >
                    {letters[idx]}
                  </span>
                  <span className="v3-option__label">
                    <TermHighlightText
                      text={opt.text}
                      terms={question.terms}
                      onSelectTerm={(term, rect) => setActiveTerm({ term, rect })}
                    />
                  </span>
                  {badge && (
                    <span
                      className="v3-option__tag"
                      style={{
                        color:
                          idx === correctShuffledIdx
                            ? "var(--red)"
                            : "var(--slate)",
                      }}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Submit OR Feedback Sheet (08c 解套成功 / 08d 還沒解套) */}
      {!submitted ? (
        <footer
          style={{
            width: "100%",
            borderTop: "1px solid var(--line)",
            padding: "18px var(--wide-gutter)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 14, color: "var(--muted)" }}>
            {t("答對就能標記為已複習")}
          </span>
          <button
            type="button"
            disabled={selectedShuffledIdx === null}
            onClick={handleSubmit}
            className="v3-btn v3-btn--primary v3-btn--default"
          >
            {t("確認答案")}
          </button>
        </footer>
      ) : (
        <footer
          className="anim-slide-up question-feedback"
          style={{
            width: "100%",
            backgroundColor: isCorrect
              ? "var(--red-light)"
              : "var(--slate-light)",
            borderTop: isCorrect
              ? "1.5px solid var(--red)"
              : "1.5px solid var(--slate)",
            padding: "24px var(--wide-gutter)",
          }}
        >
          <div
            style={{
              maxWidth: 1120,
              margin: "0 auto",
              display: "flex",
              alignItems: "flex-start",
              gap: 24,
              justifyContent: "space-between",
            }}
          >
            {!isCorrect && <Mascot size={84} />}

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              {isCorrect ? (
                <>
                  <h3
                    style={{
                      fontFamily: "var(--font-huninn)",
                      fontWeight: 400,
                      fontSize: 26,
                      color: "var(--red)",
                    }}
                  >
                    {t("解套成功！已標記為已複習")}
                  </h3>
                  <p style={{ fontSize: 15, color: "var(--ink)" }}>
                    {t("為什麼：")}{question.explain_short}
                  </p>
                </>
              ) : (
                <>
                  <h3
                    style={{
                      fontFamily: "var(--font-huninn)",
                      fontWeight: 400,
                      fontSize: 24,
                      color: "var(--slate-dark)",
                    }}
                  >
                    {t("還沒解套，再看一次解析")}
                  </h3>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 14, color: "var(--muted)" }}>
                      {t("正確答案")}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontWeight: 700,
                        fontSize: 16,
                        color: "var(--red)",
                      }}
                    >
                      {letters[correctShuffledIdx]}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: 16 }}>
                      {shuffledOptions[correctShuffledIdx]?.text}
                    </span>
                  </div>
                  <p style={{ fontSize: 15, color: "var(--ink)" }}>
                    {t("簡單說：")}{question.explain_short}
                  </p>
                  <p style={{ fontSize: 13, color: "var(--muted)" }}>
                    {t("這題會留在「待複習」，隨時可以再挑戰")}
                  </p>
                </>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => setShowFullExplain((v) => !v)}
                  style={{
                    fontWeight: 700,
                    fontSize: 14,
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                  }}
                >
                  {showFullExplain ? t("收合完整解析 ↑") : t("看完整解析 ↓")}
                </button>
              </div>

              {showFullExplain && (
                <div
                  style={{
                    marginTop: 6,
                    backgroundColor: "rgba(255, 255, 255, 0.8)",
                    border: "1px solid var(--line)",
                    padding: "12px 16px",
                    fontSize: 14,
                    lineHeight: 1.65,
                  }}
                >
                  <p className="study-explanation">{question.explain_full}</p>
                  <AITutorBox
                    question={question}
                    selectedOptionIndex={
                      selectedShuffledIdx !== null
                        ? shuffledOptions[selectedShuffledIdx]?.origIdx
                        : null
                    }
                    onOpenAISettings={onOpenAISettings}
                  />
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
                alignSelf: "center",
                flexShrink: 0,
              }}
            >
              <button
                type="button"
                onClick={onBackToLog}
                className="v3-btn v3-btn--secondary v3-btn--default"
              >
                {t("回錯題紀錄")}
              </button>
              {isCorrect ? (
                hasNextPending && (
                  <button
                    type="button"
                    onClick={onGoNextPending}
                    className="v3-btn v3-btn--primary v3-btn--default"
                  >
                    {t("下一題待複習")}
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={handleRetrySame}
                  className="v3-btn v3-btn--primary v3-btn--default"
                >
                  {t("再試一次")}
                </button>
              )}
            </div>
          </div>
        </footer>
      )}

      {activeTerm && (
        <GlossaryPopover
          term={activeTerm.term}
          anchorRect={activeTerm.rect}
          onClose={() => setActiveTerm(null)}
        />
      )}
    </div>
  );
}
