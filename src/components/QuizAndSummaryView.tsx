"use client";

import { LanguageSelect, useLanguage } from "@/components/LanguageProvider";
import React, { useEffect, useState } from "react";
import { getLevelSpec } from "@/data/curriculum";
import { localizeLevel, localizeQuestion } from "@/data/localizedCurriculum";
import { GlossaryTerm, LevelSpec, QuizQuestion } from "@/types/game";
import { QuestionStudyVisual } from "./StudyVisual";
import {
  AITutorBox,
  CandleK,
  GlossaryPopover,
  Mascot,
  TermHighlightText,
} from "./SharedPrimitives";

export interface QuestionRunRecord {
  question: QuizQuestion;
  selectedOptionIndex: number;
  isCorrect: boolean;
}

export function QuizSessionView({
  level,
  questions,
  basePriceExcludingThisLevel,
  isSingleAIPractice = false,
  onRecordWrongAnswer,
  onFinishQuiz,
  onAbortQuiz,
  onOpenAISettings,
}: {
  level: 1 | 2 | 3 | 4 | 5;
  questions: QuizQuestion[];
  basePriceExcludingThisLevel: number;
  isSingleAIPractice?: boolean;
  onRecordWrongAnswer: (q: QuizQuestion, selectedIdx: number) => void;
  onFinishQuiz: (records: QuestionRunRecord[]) => void;
  onAbortQuiz: () => void;
  onOpenAISettings: () => void;
}) {
  const { t, language } = useLanguage();
  const spec: LevelSpec = localizeLevel(getLevelSpec(level), language);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showFullExplain, setShowFullExplain] = useState(false);
  const [records, setRecords] = useState<QuestionRunRecord[]>([]);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [showExitModal, setShowExitModal] = useState(false);
  const [activeTerm, setActiveTerm] = useState<{
    term: GlossaryTerm;
    rect: DOMRect | null;
  } | null>(null);

  const originalQuestion = questions[currentIdx];
  const currentQ = localizeQuestion(originalQuestion, language);
  const answeredCount = records.length;
  const currentRunScore = records.reduce(
    (sum, r) => sum + (r.isCorrect ? 20 : 0),
    0
  );
  const liveDisplayPrice = basePriceExcludingThisLevel + currentRunScore;

  // Browser tab close & browser Back button guard when answeredCount >= 1
  useEffect(() => {
    if (answeredCount < 1 || isSingleAIPractice) return;

    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }

    window.history.pushState({ quizGuard: true }, "");
    function handlePopState() {
      setShowExitModal(true);
      window.history.pushState({ quizGuard: true }, "");
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [answeredCount, isSingleAIPractice]);

  function handleRequestExit() {
    if (answeredCount === 0 || isSingleAIPractice) {
      onAbortQuiz();
    } else {
      setShowExitModal(true);
    }
  }

  function handleConfirmSubmit() {
    if (selectedIdx === null || submitted) return;
    const isCorrect = selectedIdx === currentQ.answer;
    // 作答紀錄保存原題，結算時才能依當下的語言重新顯示。
    const nextRecord: QuestionRunRecord = {
      question: originalQuestion,
      selectedOptionIndex: selectedIdx,
      isCorrect,
    };
    setRecords((prev) => [...prev, nextRecord]);
    setConsecutiveCorrect((prev) => (isCorrect ? prev + 1 : 0));
    setSubmitted(true);

    // AI 即時練習題沒有固定題庫 ID 可供日後查詢，因此不加入錯題紀錄。
    if (!isCorrect && !isSingleAIPractice) {
      onRecordWrongAnswer(originalQuestion, selectedIdx);
    }
  }

  function handleNextQuestion() {
    setActiveTerm(null);
    if (currentIdx + 1 >= questions.length) {
      if (isSingleAIPractice) {
        onAbortQuiz();
      } else {
        onFinishQuiz(records);
      }
      return;
    }
    setCurrentIdx((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
    setSelectedIdx(null);
    setSubmitted(false);
    setShowFullExplain(false);
  }

  const letters = ["A", "B", "C", "D"] as const;
  const lastRecord = submitted ? records[records.length - 1] : null;
  const isCurrentCorrect = Boolean(lastRecord?.isCorrect);
  const isReportQuestion = currentQ.type === "report" && Boolean(currentQ.report || currentQ.studyVisual);

  return (
    <div
      style={{
        minHeight: "var(--screen-height)",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--paper)",
      }}
    >
      {/* Quiz Header */}
      <header
        className="session-header"
        style={{
          width: "100%",
          borderBottom: "1.5px solid var(--ink)",
          padding: "14px var(--page-gutter)",
          display: "flex",
          alignItems: "center",
          gap: 20,
          backgroundColor: "var(--paper)",
        }}
      >
        <button
          type="button"
          onClick={handleRequestExit}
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
            flexShrink: 0,
          }}
          aria-label={t("離開本關")}
        >
          ✕
        </button>

        {/* K-bar Progress */}
        <div className="session-candles" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>
            {isSingleAIPractice ? t("AI 加練") : t("本關走勢")}
          </span>
          {questions.map((q, i) => {
            const rec = records[i];
            const candleStatus = !rec
              ? "Pending"
              : rec.isCorrect
                ? "Up"
                : "Down";
            return (
              <CandleK
                key={q.id}
                status={candleStatus}
                animate={Boolean(rec && i === records.length - 1)}
              />
            );
          })}
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: 15,
              color: "var(--ink)",
            }}
          >
            {Math.min(currentIdx + 1, questions.length)} / {questions.length}
          </span>
        </div>

        <div className="session-header-spacer" style={{ flex: 1 }} />

        {!isSingleAIPractice && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>
              {t("學習股價")}
            </span>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 24,
                color: "var(--ink)",
              }}
            >
              {liveDisplayPrice}
            </span>
            {submitted && isCurrentCorrect && (
              <span
                className="anim-pop-delta"
                style={{
                  backgroundColor: "var(--red)",
                  color: "var(--white)",
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 13,
                  padding: "2px 8px",
                  borderRadius: 6,
                }}
              >
                +20
              </span>
            )}
          </div>
        )}

        <div
          style={{
            border: "1px solid var(--line)",
            borderRadius: 6,
            padding: "4px 8px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              color: "var(--muted)",
            }}
          >
            {spec.code} {spec.title}
          </span>
        </div>
        <LanguageSelect />
      </header>

      {/* Main Question Body */}
      <main
        className="question-layout"
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 1280,
          margin: "0 auto",
          padding: isReportQuestion ? "28px var(--wide-gutter)" : "36px var(--page-gutter) 28px",
          display: "flex",
          justifyContent: isReportQuestion ? "space-between" : "center",
          alignItems: "flex-start",
          gap: 48,
        }}
      >
        {/* Left Report Clipping (L4 / L5 Report Questions) */}
        {isReportQuestion && (
          <div className="question-report" style={{ flex: "1 1 540px", maxWidth: 592 }}>
            <QuestionStudyVisual key={currentQ.id} question={currentQ} submitted={submitted} />
          </div>
        )}

        {/* Question & 4 Options Column (640px normal / 480px report) */}
        <div
          style={{
            width: "100%",
            maxWidth: isReportQuestion ? 480 : 640,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {/* Mascot Hint on Normal Quiz before submitting */}
          {!isReportQuestion && !submitted && currentQ.hint && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 4,
              }}
            >
              <Mascot size={48} />
              <div
                style={{
                  borderLeft: "4px solid var(--yellow)",
                  padding: "2px 14px",
                  flex: 1,
                }}
              >
                <p
                  style={{
                    fontFamily: "var(--font-huninn)",
                    fontSize: 15,
                    color: "var(--muted)",
                  }}
                >
                  {currentQ.hint}
                </p>
              </div>
            </div>
          )}

          {/* Q Number */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 14,
                color: "var(--ink)",
              }}
            >
              Q{currentIdx + 1}
            </span>
            <span style={{ fontSize: 13, color: "var(--muted)" }}>
              {t("第 {0} 題 / 共 {1} 題", currentIdx + 1, questions.length)}
            </span>
          </div>

          {/* Question Stem */}
          {currentQ.type === "chart" && currentQ.studyVisual && (
            <QuestionStudyVisual question={currentQ} submitted={submitted} />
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
            <TermHighlightText
              text={currentQ.stem}
              terms={currentQ.terms}
              onSelectTerm={(term, rect) => setActiveTerm({ term, rect })}
            />
          </h2>

          {/* Report question inline hint */}
          {isReportQuestion && currentQ.hint && (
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
                {currentQ.hint}
              </p>
            </div>
          )}

          {/* Chart / Table visual for L2 & L3 chart questions */}
          {currentQ.type === "chart" && currentQ.chart && (
            <QuestionStudyVisual question={currentQ} submitted={submitted} />
          )}

          {/* 4 Options (V3/Option) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 13,
              marginTop: 4,
            }}
          >
            {currentQ.options.map((optText, idx) => {
              let optClass = "v3-option";
              let rightBadge: string | null = null;

              if (!submitted) {
                if (selectedIdx === idx) {
                  optClass += " v3-option--selected";
                }
              } else {
                if (idx === currentQ.answer) {
                  optClass += " v3-option--correct";
                  rightBadge = t("✓ 正確答案");
                } else if (idx === selectedIdx) {
                  optClass += " v3-option--wrong";
                  rightBadge = t("✕ 你的選擇");
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedIdx(idx)}
                  className={optClass}
                >
                  <span
                    className="v3-option__letter"
                    style={{
                      color:
                        submitted && idx === currentQ.answer
                          ? "var(--red)"
                          : undefined,
                    }}
                  >
                    {letters[idx]}
                  </span>
                  <span className="v3-option__label">
                    <TermHighlightText
                      text={optText}
                      terms={currentQ.terms}
                      onSelectTerm={(term, rect) => setActiveTerm({ term, rect })}
                    />
                  </span>
                  {rightBadge && (
                    <span
                      className="v3-option__tag"
                      style={{
                        color:
                          idx === currentQ.answer
                            ? "var(--red)"
                            : "var(--slate)",
                      }}
                    >
                      {rightBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Submit Bar OR Feedback Sheet */}
      {!submitted ? (
        <footer
          style={{
            width: "100%",
            borderTop: "1px solid var(--line)",
            backgroundColor: "var(--paper)",
            padding: "18px var(--wide-gutter)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 14, color: "var(--muted)" }}>
            {isReportQuestion
              ? t("先讀報告，再作答。報告可放大檢視。")
              : currentQ.terms.length > 0
                ? t("看不懂的詞？點底線字就有白話解釋")
                : t("選一個最符合的答案，再點確認答案")}
          </span>
          <button
            type="button"
            disabled={selectedIdx === null}
            onClick={handleConfirmSubmit}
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
            backgroundColor: isCurrentCorrect
              ? "var(--red-light)"
              : "var(--slate-light)",
            borderTop: isCurrentCorrect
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
            {/* Mascot 小白 appears ONLY on Wrong Feedback Sheet per Figma rule */}
            {!isCurrentCorrect && (
              <div style={{ paddingTop: 4 }}>
                <Mascot size={80} />
              </div>
            )}

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              {isCurrentCorrect ? (
                <h3
                  style={{
                    fontFamily: "var(--font-huninn)",
                    fontWeight: 400,
                    fontSize: 26,
                    color: "var(--red)",
                  }}
                >
                  {consecutiveCorrect >= 3
                    ? isSingleAIPractice
                      ? t("連三紅！答對了")
                      : t("連三紅！學習股價 +20")
                    : isSingleAIPractice
                      ? t("答對了！觀念很穩")
                      : t("答對了！學習股價 +20")}
                </h3>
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
                    {t("差一點！這題先套牢，答對就解套")}
                  </h3>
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
                        fontSize: 14,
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
                        fontSize: 16,
                        color: "var(--red)",
                      }}
                    >
                      {letters[currentQ.answer]}
                    </span>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: 16,
                        color: "var(--ink)",
                      }}
                    >
                      {currentQ.options[currentQ.answer]}
                    </span>
                  </div>
                </>
              )}

              <p style={{ fontSize: 15, color: "var(--ink)", lineHeight: 1.55 }}>
                {isCurrentCorrect ? t("為什麼：") : t("簡單說：")}
                <TermHighlightText
                  text={currentQ.explain_short}
                  terms={currentQ.terms}
                  onSelectTerm={(term, rect) => setActiveTerm({ term, rect })}
                />
              </p>

              <div>
                <button
                  type="button"
                  onClick={() => setShowFullExplain((v) => !v)}
                  style={{
                    fontWeight: 700,
                    fontSize: 14,
                    color: "var(--ink)",
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                  }}
                >
                  {showFullExplain ? t("收合完整解析 ↑") : t("看完整解析 ↓")}
                </button>
              </div>

              {showFullExplain && (
                <div
                  className="anim-fade"
                  style={{
                    marginTop: 6,
                    backgroundColor: "rgba(255, 255, 255, 0.78)",
                    border: "1px solid var(--line)",
                    padding: "12px 16px",
                    fontSize: 14,
                    lineHeight: 1.65,
                    color: "var(--ink)",
                  }}
                >
                  <p className="study-explanation">
                    <TermHighlightText
                      text={currentQ.explain_full}
                      terms={currentQ.terms}
                      onSelectTerm={(term, rect) => setActiveTerm({ term, rect })}
                    />
                  </p>

                  {/* Terms Quick Chips */}
                  {currentQ.terms.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginTop: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <span style={{ fontSize: 12, color: "var(--muted)" }}>
                        {t("本題名詞小卡：")}
                      </span>
                      {currentQ.terms.slice(0, 2).map((t) => (
                        <button
                          key={t.word}
                          type="button"
                          onClick={(e) => {
                            const rect = (
                              e.currentTarget as HTMLElement
                            ).getBoundingClientRect();
                            setActiveTerm({ term: t, rect });
                          }}
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: 6,
                            border: "1px solid var(--ink)",
                            backgroundColor: "var(--paper)",
                          }}
                        >
                          {t.word}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* AI Tutor Box powered by NCCU Anthropic Endpoint */}
                  <AITutorBox
                    question={currentQ}
                    selectedOptionIndex={selectedIdx}
                    onOpenAISettings={onOpenAISettings}
                  />
                </div>
              )}
            </div>

            <div style={{ alignSelf: "center", flexShrink: 0 }}>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="v3-btn v3-btn--primary v3-btn--default"
              >
                {isSingleAIPractice
                  ? t("完成加練，回地圖")
                  : currentIdx + 1 >= questions.length
                    ? t("看收盤報告")
                    : isCurrentCorrect
                      ? t("下一題")
                      : t("我懂了，下一題")}
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* 06c Glossary Popover */}
      {activeTerm && (
        <GlossaryPopover
          term={activeTerm.term}
          anchorRect={activeTerm.rect}
          onClose={() => setActiveTerm(null)}
        />
      )}

      {/* 04b Mid-quiz Exit Confirmation Modal (480px) */}
      {showExitModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(30, 28, 25, 0.22)",
            zIndex: 90,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={() => setShowExitModal(false)}
        >
          <div
            className="anim-fade scrollable-dialog"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 480,
              backgroundColor: "var(--paper)",
              border: "1.5px solid var(--ink)",
              borderRadius: 6,
              boxShadow: "var(--shadow-modal)",
              padding: "24px var(--panel-gutter)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <h3
              style={{
                fontFamily: "var(--font-huninn)",
                fontWeight: 400,
                fontSize: 26,
                color: "var(--ink)",
              }}
            >
              {t("現在離開，這關要從頭來過")}
            </h3>
            <p style={{ fontSize: 15, color: "var(--muted)", lineHeight: 1.5 }}>
              {t("你已經答了 {0} 題，離開後不會保留這次的作答進度。", answeredCount)}
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 12,
                marginTop: 8,
              }}
            >
              <button
                type="button"
                onClick={onAbortQuiz}
                className="v3-btn v3-btn--secondary v3-btn--default"
              >
                {t("離開")}
              </button>
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="v3-btn v3-btn--primary v3-btn--default"
              >
                {t("繼續作答")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 07a / 07b 收盤報告（關卡結算：通關 vs 未通關）
 */
export function ClosingSummaryView({
  level,
  records,
  priceBefore,
  priceAfter,
  onBackToMap,
  onRetryLevel,
  onNextLevel,
  onGoWrongLog,
}: {
  level: 1 | 2 | 3 | 4 | 5;
  records: QuestionRunRecord[];
  priceBefore: number;
  priceAfter: number;
  onBackToMap: () => void;
  onRetryLevel: () => void;
  onNextLevel: (nextLvl: 1 | 2 | 3 | 4 | 5) => void;
  onGoWrongLog: () => void;
}) {
  const { t, language } = useLanguage();
  const spec = localizeLevel(getLevelSpec(level), language);
  const correctCount = records.filter((r) => r.isCorrect).length;
  const score = correctCount * 20;
  const passed = score >= 80;
  const priceDiff = priceAfter - priceBefore;
  const neededMore = Math.max(1, Math.ceil((80 - score) / 20));
  const wrongLabels = records
    .map((r, idx) => (!r.isCorrect ? `Q${idx + 1}` : null))
    .filter(Boolean) as string[];

  return (
    <div
      style={{
        maxWidth: 1280,
        margin: "0 auto",
        padding: "48px var(--wide-gutter) 64px",
        display: "flex",
        gap: "clamp(32px, 5vw, 72px)",
        alignItems: "flex-start",
        flexWrap: "wrap",
      }}
    >
      {/* Left Closing Summary (460px) */}
      <div
        style={{
          width: "min(100%, 460px)",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          flexShrink: 0,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            fontSize: 13,
            color: "var(--muted)",
          }}
        >
          {spec.code} {spec.title} {t("・ 收盤報告")}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 8,
            position: "relative",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(76px, 13vw, 150px)",
              lineHeight: 1,
              color: "var(--ink)",
            }}
          >
            {score}
          </span>
          <span
            style={{
              fontWeight: 700,
              fontSize: 22,
              color: "var(--ink)",
            }}
          >
            {t("分")}
          </span>

          {/* Stamp 合格 (when passed) OR Mascot 小白 (when failed, per Figma rule) */}
          {passed ? (
            <div className="summary-stamp"
              style={{
                position: "absolute",
                left: 235,
                top: 22,
                transform: "rotate(12deg)",
                border: "4px solid var(--red)",
                borderRadius: 6,
                padding: "4px 16px",
                opacity: 0.92,
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-sans)",
                  fontWeight: 900,
                  fontSize: 44,
                  color: "var(--red)",
                  lineHeight: 1.1,
                  whiteSpace: "nowrap",
                }}
              >
                {t("合格")}
              </span>
            </div>
          ) : (
            <div className="summary-mascot"
              style={{
                position: "absolute",
                left: 265,
                top: 16,
                pointerEvents: "none",
              }}
            >
              <Mascot size="clamp(76px, 22vw, 120px)" />
            </div>
          )}
        </div>

        <h2
          style={{
            fontFamily: "var(--font-huninn)",
            fontWeight: 400,
            fontSize: 28,
            color: "var(--ink)",
          }}
        >
          {passed
            ? level < 5
              ? t("通關！Level {0} 已解鎖", level + 1)
              : t("全數通關！五關收盤大滿貫")
            : t("差一點！再對 {0} 題就通關", neededMore)}
        </h2>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: "var(--muted)" }}>
            {t("學習股價")}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: 18,
              color: "var(--ink)",
            }}
          >
            {priceBefore} → {priceAfter}
          </span>
          {passed ? (
            priceDiff > 0 ? (
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--red)",
                }}
              >
                +{priceDiff}
              </span>
            ) : (
              <span style={{ fontSize: 13, color: "var(--muted)" }}>
                {t("已保留最高分")}
              </span>
            )
          ) : (
            <span style={{ fontSize: 14, color: "var(--muted)" }}>
              {t("未通關不計入")}
            </span>
          )}
        </div>

        <div style={{ height: 12 }} />

        {/* K-bar Run Summary */}
        <div
          style={{
            borderTop: "1px solid var(--line)",
            padding: "14px 0",
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>
            {t("本關走勢")}
          </span>
          {records.map((r, i) => (
            <CandleK
              key={i}
              status={r.isCorrect ? "Up" : "Down"}
              scale={1.3}
            />
          ))}
        </div>

        <div style={{ height: 20 }} />

        {/* Action Buttons */}
        {passed ? (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={onBackToMap}
              className="v3-btn v3-btn--secondary v3-btn--default"
            >
              {t("回關卡地圖")}
            </button>
            {level < 5 ? (
              <button
                type="button"
                onClick={() => onNextLevel((level + 1) as 1 | 2 | 3 | 4 | 5)}
                className="v3-btn v3-btn--primary v3-btn--default"
              >
                {t("前往 L")}{level + 1}
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoWrongLog}
                className="v3-btn v3-btn--primary v3-btn--default"
              >
                {t("查看錯題紀錄")}
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={onGoWrongLog}
              className="v3-btn v3-btn--secondary v3-btn--default"
            >
              {t("看錯題紀錄")}
            </button>
            <button
              type="button"
              onClick={onRetryLevel}
              className="v3-btn v3-btn--primary v3-btn--default"
            >
              {t("重新挑戰")}
            </button>
          </div>
        )}
      </div>

      {/* Right Per-question Results */}
      <div style={{ flex: "1 1 480px", minWidth: 0 }}>
        <div
          style={{
            borderBottom: "1.5px solid var(--ink)",
            paddingBottom: 10,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 15 }}>{t("每題結果")}</span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            {t("答對")} {correctCount} / {records.length}
          </span>
        </div>

        {records.map((rec, idx) => (
          <div
            key={rec.question.id}
            style={{
              borderBottom: "1px solid var(--line)",
              padding: "16px 0",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 14,
                color: "var(--muted)",
                flexShrink: 0,
              }}
            >
              Q{idx + 1}
            </span>
            <span
              style={{
                flex: 1,
                fontWeight: 500,
                fontSize: 16,
                color: rec.isCorrect ? "var(--ink)" : "var(--slate)",
              }}
            >
              {localizeQuestion(rec.question, language).stem}
            </span>
            <span
              style={{
                fontWeight: 700,
                fontSize: 14,
                color: rec.isCorrect ? "var(--red)" : "var(--slate)",
                whiteSpace: "nowrap",
              }}
            >
              {rec.isCorrect ? "✓ +20" : t("✕ 已加入錯題紀錄")}
            </span>
          </div>
        ))}

        {wrongLabels.length > 0 && (
          <div
            style={{
              marginTop: 20,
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
              {wrongLabels.join("、")} {t("已加入錯題紀錄，之後答對就會標記為已複習")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
