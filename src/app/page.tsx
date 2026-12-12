"use client";

import { useLanguage } from "@/components/LanguageProvider";
import React, { useEffect, useState } from "react";
import { getQuestionById, getQuestionsByLevel } from "@/data/curriculum";
import {
  INITIAL_PROGRESS,
  clearProgress,
  computeStockPrice,
  getTodayDateStr,
  getYesterdayDateStr,
  loadLocalAIConfig,
  loadProgress,
  saveProgress,
} from "@/lib/storage";
import { GameProgress, QuizQuestion } from "@/types/game";
import { HomeView } from "@/components/HomeView";
import { AIBookmarksView } from "@/components/AIBookmarksView";
import { MapView } from "@/components/MapView";
import { useOnline } from "@/components/PwaControls";
import {
  ClosingSummaryView,
  QuestionRunRecord,
  QuizSessionView,
} from "@/components/QuizAndSummaryView";
import {
  AISettingsModal,
  TopHeader,
} from "@/components/SharedPrimitives";
import {
  WrongLogListView,
  WrongReviewQuizView,
} from "@/components/WrongLogView";

type AppScreen =
  | { kind: "home" }
  | { kind: "map"; openIntroLevel?: 1 | 2 | 3 | 4 | 5 | null }
  | {
      kind: "quiz";
      level: 1 | 2 | 3 | 4 | 5;
      questions: QuizQuestion[];
      isSingleAIPractice?: boolean;
    }
  | {
      kind: "summary";
      level: 1 | 2 | 3 | 4 | 5;
      records: QuestionRunRecord[];
      priceBefore: number;
      priceAfter: number;
    }
  | { kind: "wrong-log" }
  | { kind: "ai-bookmarks" }
  | { kind: "wrong-review"; questionId: string };

export default function BaiGuJingApp() {
  const { t } = useLanguage();
  const online = useOnline();
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<GameProgress>(INITIAL_PROGRESS);
  const [demoMode, setDemoMode] = useState(false);
  const [screen, setScreen] = useState<AppScreen>({ kind: "home" });
  const [showResetModal, setShowResetModal] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [envAIConfigured, setEnvAIConfigured] = useState(false);
  const [localHasKey, setLocalHasKey] = useState(false);

  useEffect(() => {
    // 等畫面載入到瀏覽器後才讀取本機進度，讓初始畫面和伺服器輸出一致。
    const loaded = loadProgress();
    setProgress(loaded);

    const params = new URLSearchParams(window.location.search);
    if (params.has("demo")) {
      setDemoMode(true);
    }

    const aiCfg = loadLocalAIConfig();
    setLocalHasKey(Boolean(aiCfg.apiKey));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!online) return;
    const controller = new AbortController();
    fetch("/api/ai", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        setEnvAIConfigured(Boolean(data?.configuredInEnv));
      })
      .catch(() => {
        // ignore
      });

    return () => controller.abort();
  }, [online]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [screen]);

  function updateAndPersist(updater: (prev: GameProgress) => GameProgress) {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }

  function handleRecordWrongAnswer(q: QuizQuestion, selectedIdx: number) {
    const selectedText = q.options[selectedIdx] ?? "";
    const nowIso = new Date().toISOString();
    updateAndPersist((prev) => {
      const existingIdx = prev.wrongLog.findIndex((w) => w.questionId === q.id);
      const nextEntry = {
        questionId: q.id,
        level: q.level,
        selectedOptionIndex: selectedIdx,
        selectedOptionText: selectedText,
        addedAt: nowIso,
        status: "pending" as const,
      };
      // 同一題再次答錯時更新原紀錄，讓它回到待複習狀態。
      if (existingIdx >= 0) {
        const copy = [...prev.wrongLog];
        copy[existingIdx] = nextEntry;
        return { ...prev, wrongLog: copy };
      }
      return { ...prev, wrongLog: [nextEntry, ...prev.wrongLog] };
    });
  }

  function handleFinishLevelQuiz(
    level: 1 | 2 | 3 | 4 | 5,
    records: QuestionRunRecord[]
  ) {
    const priceBefore = computeStockPrice(progress);
    const score = records.reduce((s, r) => s + (r.isCorrect ? 20 : 0), 0);
    const passed = score >= 80;
    const today = getTodayDateStr();
    const yesterday = getYesterdayDateStr();

    let computedAfter = priceBefore;

    updateAndPersist((prev) => {
      const prevHigh = prev.highScores[level] ?? 0;
      const nextHigh = Math.max(prevHigh, score);
      const nextCleared =
        passed && !prev.clearedLevels.includes(level)
          ? [...prev.clearedLevels, level]
          : prev.clearedLevels;

      // 同一天重刷不累加連續天數。跨日後依昨天是否有學習決定續計或重算。
      let nextStreak = prev.streakDays;
      if (prev.lastStudyDate !== today) {
        if (prev.lastStudyDate === yesterday) {
          nextStreak = prev.streakDays + 1;
        } else {
          nextStreak = 1;
        }
      }

      const nextProg: GameProgress = {
        ...prev,
        highScores: {
          ...prev.highScores,
          [level]: nextHigh,
        },
        clearedLevels: nextCleared,
        streakDays: nextStreak,
        lastStudyDate: today,
        todayGain: prev.todayGain,
        todayGainDate: today,
      };

      const afterPrice = computeStockPrice(nextProg);
      const gainDelta = Math.max(0, afterPrice - computeStockPrice(prev));
      nextProg.todayGain =
        (prev.todayGainDate === today ? prev.todayGain : 0) + gainDelta;
      computedAfter = afterPrice;
      return nextProg;
    });

    setScreen({
      kind: "summary",
      level,
      records,
      priceBefore,
      priceAfter: computedAfter,
    });
  }

  function handleMarkReviewed(questionId: string) {
    const nowIso = new Date().toISOString();
    updateAndPersist((prev) => ({
      ...prev,
      wrongLog: prev.wrongLog.map((w) =>
        w.questionId === questionId
          ? { ...w, status: "reviewed", reviewedAt: nowIso }
          : w
      ),
    }));
  }

  function startStandardLevel(lvl: 1 | 2 | 3 | 4 | 5) {
    const qs = getQuestionsByLevel(lvl);
    setScreen({
      kind: "quiz",
      level: lvl,
      questions: qs,
      isSingleAIPractice: false,
    });
  }

  if (!hydrated) {
    return (
      <div
        style={{
          minHeight: "var(--screen-height)",
          backgroundColor: "var(--paper)",
        }}
      />
    );
  }

  const aiReady = envAIConfigured || localHasKey;

  // Full-screen Quiz / Wrong Review views have their own dedicated header
  if (screen.kind === "quiz") {
    const prevClearedThisLevel = progress.clearedLevels.includes(screen.level)
      ? (progress.highScores[screen.level] ?? 0)
      : 0;
    // 作答畫面會加上本次得分，先扣除該關舊分數以免重複計入。
    const baseExcludingCurrent = Math.max(
      0,
      computeStockPrice(progress) - prevClearedThisLevel
    );

    return (
      <>
        <QuizSessionView
          key={`${screen.level}-${screen.questions[0]?.id ?? "q"}`}
          level={screen.level}
          questions={screen.questions}
          basePriceExcludingThisLevel={baseExcludingCurrent}
          isSingleAIPractice={screen.isSingleAIPractice}
          onRecordWrongAnswer={handleRecordWrongAnswer}
          onFinishQuiz={(records) =>
            handleFinishLevelQuiz(screen.level, records)
          }
          onAbortQuiz={() => setScreen({ kind: "map", openIntroLevel: null })}
          onOpenAISettings={() => setShowAISettings(true)}
        />
        {showAISettings && (
          <AISettingsModal
            envConfigured={envAIConfigured}
            onClose={() => setShowAISettings(false)}
            onSaved={(cfg) => setLocalHasKey(Boolean(cfg.apiKey))}
          />
        )}
      </>
    );
  }

  if (screen.kind === "wrong-review") {
    const entry = progress.wrongLog.find(
      (w) => w.questionId === screen.questionId
    );
    const question = getQuestionById(screen.questionId);
    if (entry && question) {
      const otherPending = progress.wrongLog.filter(
        (w) => w.status === "pending" && w.questionId !== screen.questionId
      );
      return (
        <>
          <WrongReviewQuizView
            key={screen.questionId}
            entry={entry}
            question={question}
            hasNextPending={otherPending.length > 0}
            onMarkReviewed={handleMarkReviewed}
            onBackToLog={() => setScreen({ kind: "wrong-log" })}
            onGoNextPending={() => {
              if (otherPending[0]) {
                setScreen({
                  kind: "wrong-review",
                  questionId: otherPending[0].questionId,
                });
              } else {
                setScreen({ kind: "wrong-log" });
              }
            }}
            onOpenAISettings={() => setShowAISettings(true)}
          />
          {showAISettings && (
            <AISettingsModal
              envConfigured={envAIConfigured}
              onClose={() => setShowAISettings(false)}
              onSaved={(cfg) => setLocalHasKey(Boolean(cfg.apiKey))}
            />
          )}
        </>
      );
    }
  }

  const activeNavTab =
    screen.kind === "home"
      ? "home"
      : screen.kind === "wrong-log"
        ? "wrong"
        : screen.kind === "ai-bookmarks"
          ? "bookmarks"
          : "map";

  return (
    <div style={{ minHeight: "var(--screen-height)", backgroundColor: "var(--paper)" }}>
      <TopHeader
        activeTab={activeNavTab}
        demoMode={demoMode}
        aiReady={aiReady}
        onNavigate={(tab) => {
          if (tab === "home") setScreen({ kind: "home" });
          else if (tab === "wrong") setScreen({ kind: "wrong-log" });
          else if (tab === "bookmarks") setScreen({ kind: "ai-bookmarks" });
          else setScreen({ kind: "map", openIntroLevel: null });
        }}
        onOpenAISettings={() => setShowAISettings(true)}
        onOpenReset={() => setShowResetModal(true)}
      />

      {screen.kind === "home" && (
        <HomeView
          progress={progress}
          demoMode={demoMode}
          onStartGame={(introLvl) =>
            setScreen({ kind: "map", openIntroLevel: introLvl ?? null })
          }
        />
      )}

      {screen.kind === "map" && (
        <MapView
          progress={progress}
          demoMode={demoMode}
          initialIntroLevel={screen.openIntroLevel}
          onStartLevel={(lvl) => startStandardLevel(lvl)}
          onStartAIPractice={(lvl, aiQ) =>
            setScreen({
              kind: "quiz",
              level: lvl,
              questions: [aiQ],
              isSingleAIPractice: true,
            })
          }
          onGoWrongLog={() => setScreen({ kind: "wrong-log" })}
          onOpenAISettings={() => setShowAISettings(true)}
        />
      )}

      {screen.kind === "summary" && (
        <ClosingSummaryView
          level={screen.level}
          records={screen.records}
          priceBefore={screen.priceBefore}
          priceAfter={screen.priceAfter}
          onBackToMap={() => setScreen({ kind: "map", openIntroLevel: null })}
          onRetryLevel={() => startStandardLevel(screen.level)}
          onNextLevel={(nextLvl) =>
            setScreen({ kind: "map", openIntroLevel: nextLvl })
          }
          onGoWrongLog={() => setScreen({ kind: "wrong-log" })}
        />
      )}

      {screen.kind === "wrong-log" && (
        <WrongLogListView
          wrongLog={progress.wrongLog}
          onStartReviewQuestion={(qId) =>
            setScreen({ kind: "wrong-review", questionId: qId })
          }
          onGoMap={() => setScreen({ kind: "map", openIntroLevel: null })}
          onOpenAISettings={() => setShowAISettings(true)}
        />
      )}

      {screen.kind === "ai-bookmarks" && (
        <AIBookmarksView onGoMap={() => setScreen({ kind: "map", openIntroLevel: null })} />
      )}

      {/* 02b Reset Progress Confirmation Modal (480px) */}
      {showResetModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(30, 28, 25, 0.22)",
            zIndex: 95,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={() => setShowResetModal(false)}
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
              {t("要重置所有進度嗎？")}
            </h3>
            <p style={{ fontSize: 15, color: "var(--muted)", lineHeight: 1.55 }}>
              {t("學習股價、通關紀錄和錯題紀錄都會清空，所有關卡回到只有 L1 可以玩。這個動作無法復原。")}
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                flexWrap: "wrap",
                gap: 12,
                marginTop: 8,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  const reset = clearProgress();
                  setProgress(reset);
                  setShowResetModal(false);
                  setScreen({ kind: "map", openIntroLevel: null });
                }}
                className="v3-btn v3-btn--secondary v3-btn--default"
              >
                {t("確認重置")}
              </button>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="v3-btn v3-btn--primary v3-btn--default"
              >
                {t("取消")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Settings Modal */}
      {showAISettings && (
        <AISettingsModal
          envConfigured={envAIConfigured}
          onClose={() => setShowAISettings(false)}
          onSaved={(cfg) => setLocalHasKey(Boolean(cfg.apiKey))}
        />
      )}
    </div>
  );
}
