"use client";

import { useLanguage } from "@/components/LanguageProvider";
import React, { useEffect, useRef, useState } from "react";
import { useOnline } from "./PwaControls";
import { LEVELS, getLevelSpec } from "@/data/curriculum";
import { localizeLevel } from "@/data/localizedCurriculum";
import { computeStockPrice, loadLocalAIConfig } from "@/lib/storage";
import { GameProgress, QuizQuestion } from "@/types/game";

const LEVEL_POSITIONS: Record<
  1 | 2 | 3 | 4 | 5,
  { left: number; top: number; cx: number; cy: number }
> = {
  1: { left: 28, top: 492, cx: 70, cy: 520 },
  2: { left: 206, top: 407, cx: 255, cy: 435 },
  3: { left: 400, top: 317, cx: 440, cy: 345 },
  4: { left: 564, top: 227, cx: 620, cy: 255 },
  5: { left: 734, top: 137, cx: 790, cy: 165 },
};

export function MapView({
  progress,
  demoMode,
  initialIntroLevel,
  onStartLevel,
  onStartAIPractice,
  onGoWrongLog,
  onOpenAISettings,
}: {
  progress: GameProgress;
  demoMode: boolean;
  initialIntroLevel?: 1 | 2 | 3 | 4 | 5 | null;
  onStartLevel: (level: 1 | 2 | 3 | 4 | 5) => void;
  onStartAIPractice: (level: 1 | 2 | 3 | 4 | 5, aiQuestion: QuizQuestion) => void;
  onGoWrongLog: () => void;
  onOpenAISettings: () => void;
}) {
  const { t, language } = useLanguage();
  const online = useOnline();
  const [introLevel, setIntroLevel] = useState<1 | 2 | 3 | 4 | 5 | null>(
    initialIntroLevel ?? null
  );
  const [lockedPopover, setLockedPopover] = useState<{
    level: 1 | 2 | 3 | 4 | 5;
    left: number;
    top: number;
  } | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiMissingKey, setAiMissingKey] = useState(false);

  const lockedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialIntroLevel) {
      setIntroLevel(initialIntroLevel);
    }
  }, [initialIntroLevel]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (lockedRef.current && !lockedRef.current.contains(e.target as Node)) {
        setLockedPopover(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const stockPrice = computeStockPrice(progress);
  const clearedCount = progress.clearedLevels.length;
  const highestSingle = Math.max(
    0,
    ...Object.values(progress.highScores).map((v) => v ?? 0)
  );
  const pendingWrongCount = progress.wrongLog.filter(
    (w) => w.status === "pending"
  ).length;

  // Determine the current frontier level (first uncleared level, or L5 if all cleared)
  const currentFrontier: 1 | 2 | 3 | 4 | 5 = (() => {
    for (const l of [1, 2, 3, 4, 5] as const) {
      if (!progress.clearedLevels.includes(l)) return l;
    }
    return 5;
  })();

  function isLevelUnlocked(lvl: 1 | 2 | 3 | 4 | 5): boolean {
    if (demoMode || lvl === 1) return true;
    if (progress.clearedLevels.includes(lvl)) return true;
    return progress.clearedLevels.includes((lvl - 1) as 1 | 2 | 3 | 4);
  }

  function getTagStatus(lvl: 1 | 2 | 3 | 4 | 5): "Cleared" | "Current" | "Locked" {
    if (lvl === currentFrontier && isLevelUnlocked(lvl) && !progress.clearedLevels.includes(5)) {
      return "Current";
    }
    if (progress.clearedLevels.includes(lvl) || (demoMode && lvl !== currentFrontier)) {
      return "Cleared";
    }
    if (isLevelUnlocked(lvl)) {
      return "Current";
    }
    return "Locked";
  }

  // Build solid polyline points for cleared progress along the stock path
  const solidPoints: string[] = [];
  for (const l of [1, 2, 3, 4, 5] as const) {
    if (l === 1 && (clearedCount > 0 || demoMode)) {
      solidPoints.push(`${LEVEL_POSITIONS[1].cx},${LEVEL_POSITIONS[1].cy}`);
    } else if (l <= currentFrontier && (progress.clearedLevels.includes((l - 1) as 1 | 2 | 3 | 4) || demoMode)) {
      solidPoints.push(`${LEVEL_POSITIONS[l].cx},${LEVEL_POSITIONS[l].cy}`);
    }
  }

  async function handleGenerateAIQuestion(lvl: 1 | 2 | 3 | 4 | 5) {
    setAiGenerating(true);
    setAiError(null);
    setAiMissingKey(false);
    try {
      const cfg = loadLocalAIConfig();
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "generate_question",
          language,
          level: lvl,
          apiKey: cfg.apiKey || undefined,
          baseUrl: cfg.baseUrl || undefined,
          model: cfg.model || undefined,
        }),
      });
      const data = await res.json();
      if (data.missingKey) {
        setAiMissingKey(true);
        setAiError(data.message);
      } else if (!data.ok || !data.question) {
        setAiError(data.message || t("AI 出題失敗，請稍後再試"));
      } else {
        setIntroLevel(null);
        onStartAIPractice(lvl, data.question);
      }
    } catch {
      setAiError(t("連線異常，無法呼叫 AI 出題接口"));
    } finally {
      setAiGenerating(false);
    }
  }

  const activeIntroSpec = introLevel ? localizeLevel(getLevelSpec(introLevel), language) : null;
  const activeIntroHigh = introLevel ? progress.highScores[introLevel] : undefined;

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div className="map-layout"
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "32px var(--page-gutter) 48px",
          display: "flex",
          gap: 40,
          alignItems: "stretch",
          minHeight: 738,
          flexWrap: "wrap",
        }}
      >
        {/* Left Stats Column (280px) */}
        <aside
          className="map-stats"
          style={{
            width: 280,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <p
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "var(--muted)",
            }}
          >
            {t("你的學習股價")}
          </p>
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "clamp(56px, 9vw, 112px)",
              lineHeight: 1,
              color: "var(--ink)",
              marginTop: 2,
            }}
          >
            {stockPrice}
          </p>
          <p
            style={{
              fontSize: 15,
              fontWeight: progress.todayGain > 0 ? 700 : 500,
              color: progress.todayGain > 0 ? "var(--red)" : "var(--muted)",
              marginTop: 6,
            }}
          >
            {stockPrice === 0
              ? t("還沒開始，加油！")
              : progress.todayGain > 0
                ? t("+{0} 今天", progress.todayGain)
                : t("繼續保持學習走勢！")}
          </p>

          <div style={{ height: 20 }} />

          <div
            style={{
              borderTop: "1px solid var(--line)",
              padding: "12px 0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 500, color: "var(--muted)" }}>
              {t("連續學習")}
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {progress.streakDays} {t("天")}
            </span>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--line)",
              padding: "12px 0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 500, color: "var(--muted)" }}>
              {t("已通關")}
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {clearedCount} / 5
            </span>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--line)",
              padding: "12px 0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 500, color: "var(--muted)" }}>
              {t("最高單關")}
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {highestSingle > 0 ? t("{0} 分", highestSingle) : "—"}
            </span>
          </div>

          <div style={{ height: 20 }} />

          <div
            style={{
              borderLeft: "4px solid var(--yellow)",
              padding: "4px 14px",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-huninn)",
                fontSize: 16,
                lineHeight: 1.5,
                color: "var(--ink)",
              }}
            >
              {clearedCount === 0 ? (
                <>
                  {t("從 L1 開始，")}
                  <br />
                  {t("答對一題就長一根紅 K")}
                </>
              ) : (
                <>
                  {t("答對一題＝一根紅 K")}
                  <br />
                  {t("把股價推到 Level 5！")}
                </>
              )}
            </p>
          </div>

          <div className="map-stats-spacer" />

          {/* Bottom Wrong List Entry */}
          <button
            type="button"
            onClick={onGoWrongLog}
            style={{
              borderTop: "1.5px solid var(--ink)",
              padding: "14px 0",
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              textAlign: "left",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontWeight: 700, fontSize: 17, color: "var(--ink)" }}>
                {t("錯題紀錄")}
              </span>
              <span
                style={{
                  fontSize: 13,
                  color: pendingWrongCount > 0 ? "var(--slate)" : "var(--muted)",
                  fontWeight: pendingWrongCount > 0 ? 700 : 400,
                }}
              >
                {progress.wrongLog.length === 0
                  ? t("還沒有錯題")
                  : pendingWrongCount > 0
                    ? t("{0} 題待複習", pendingWrongCount)
                    : t("全部解套了！")}
              </span>
            </div>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 22,
                color: "var(--ink)",
              }}
            >
              →
            </span>
          </button>
        </aside>

        {/* Right Stock Path Map (880px) */}
        <div className="map-path"
          style={{
            width: 880,
            height: 675,
            position: "relative",
            flexShrink: 0,
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-huninn)",
              fontWeight: 400,
              fontSize: 28,
              color: "var(--ink)",
            }}
          >
            {t("你的學習走勢")}
          </h2>
          <p
            style={{
              fontSize: 14,
              color: "var(--muted)",
              marginTop: 6,
            }}
          >
            {t("每通過一關（≥ 80 分），股價就往上漲一段")}
          </p>

          {/* Horizontal Price Gridlines */}
          {(
            [
              { y: 150, label: "400" },
              { y: 270, label: "300" },
              { y: 390, label: "200" },
              { y: 510, label: "100" },
            ] as const
          ).map((g) => (
            <div className="map-decoration" key={g.y}>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: g.y,
                  width: 880,
                  height: 1,
                  backgroundColor: "var(--line)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: 852,
                  top: g.y - 16,
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  color: "var(--muted)",
                }}
              >
                {g.label}
              </span>
            </div>
          ))}

          {/* Base Dashed SVG Path */}
          <img
            className="map-decoration"
            src="/assets/map-path-line.svg"
            alt=""
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 880,
              height: 674.5,
              pointerEvents: "none",
            }}
          />

          {/* Solid Ink Cleared Trend Overlay */}
          {solidPoints.length >= 2 && (
            <svg
              className="map-decoration"
              width="880"
              height="674.5"
              viewBox="0 0 880 674.5"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                pointerEvents: "none",
              }}
            >
              <polyline
                points={solidPoints.join(" ")}
                fill="none"
                stroke="#1E1C19"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
          )}

          {/* "現在在這裡 ↓" Callout above currentFrontier */}
          <div className="map-decoration"
            style={{
              position: "absolute",
              left: LEVEL_POSITIONS[currentFrontier].left + 12,
              top: LEVEL_POSITIONS[currentFrontier].top - 52,
              transform: "rotate(-5deg)",
              pointerEvents: "none",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-huninn)",
                fontSize: 18,
                color: "var(--red)",
                whiteSpace: "nowrap",
              }}
            >
              {t("現在在這裡 ↓")}
            </span>
          </div>

          {/* 5 Level Nodes */}
          {LEVELS.map((levelSpec) => {
            const spec = localizeLevel(levelSpec, language);
            const pos = LEVEL_POSITIONS[spec.level];
            const status = getTagStatus(spec.level);
            const unlocked = isLevelUnlocked(spec.level);
            const best = progress.highScores[spec.level];
            const isCurrent = status === "Current";

            return (
              <div
                key={spec.level}
                className="map-level"
                style={{
                  position: "absolute",
                  left: isCurrent ? pos.left - 19 : pos.left,
                  top: isCurrent ? pos.top - 6 : pos.top,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  minWidth: isCurrent ? 123 : 88,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (unlocked) {
                      setLockedPopover(null);
                      setAiError(null);
                      setAiMissingKey(false);
                      setIntroLevel(spec.level);
                    } else {
                      setLockedPopover({
                        level: spec.level,
                        left: Math.min(pos.left + 64, 610),
                        top: Math.max(80, pos.top - 10),
                      });
                    }
                  }}
                  aria-label={`${spec.code} ${spec.title}${unlocked ? "" : t("（尚未解鎖）")}`}
                  className={
                    status === "Current"
                      ? "v3-level-tag v3-level-tag--current"
                      : status === "Cleared"
                        ? "v3-level-tag v3-level-tag--cleared"
                        : "v3-level-tag v3-level-tag--locked"
                  }
                >
                  {spec.code}
                </button>

                <span
                  style={{
                    fontWeight: 700,
                    fontSize: 14,
                    color: unlocked ? "var(--ink)" : "var(--muted)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {spec.title}
                </span>

                {unlocked ? (
                  typeof best === "number" && progress.clearedLevels.includes(spec.level) ? (
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: "var(--muted)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {t("最高")} {best} {t("分")}
                    </span>
                  ) : (
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: "var(--red)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {t("可挑戰")}
                    </span>
                  )
                ) : (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: "var(--muted)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("通過 L")}{spec.level - 1} {t("解鎖")}
                  </span>
                )}

                {isCurrent && (
                  <button
                    type="button"
                    onClick={() => {
                      setLockedPopover(null);
                      setAiError(null);
                      setAiMissingKey(false);
                      setIntroLevel(spec.level);
                    }}
                    className="v3-btn v3-btn--primary v3-btn--default map-level-start"
                    style={{ marginTop: 4, padding: "12px 24px" }}
                  >
                    {t("開始挑戰")}
                  </button>
                )}
              </div>
            );
          })}

          {/* 02d Locked Level Popover (260px, 4px 4px 0 #1E1C19 shadow) */}
          {lockedPopover && (
            <div
              ref={lockedRef}
              className="anim-fade map-locked-popover"
              style={{
                position: "absolute",
                left: lockedPopover.left,
                top: lockedPopover.top,
                width: 260,
                zIndex: 30,
                backgroundColor: "var(--paper)",
                border: "1.5px solid var(--ink)",
                borderRadius: 6,
                boxShadow: "var(--shadow-modal)",
                padding: "16px 18px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-huninn)",
                    fontSize: 20,
                    color: "var(--ink)",
                  }}
                >
                  L{lockedPopover.level} {t("還沒解鎖")}
                </span>
                <button
                  type="button"
                  onClick={() => setLockedPopover(null)}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontWeight: 700,
                    fontSize: 13,
                    color: "var(--muted)",
                  }}
                >
                  ✕
                </button>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>
                {t("先通過 L{0} {1}（80 分以上）就能解鎖。", currentFrontier, localizeLevel(getLevelSpec(currentFrontier), language).title)}
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setLockedPopover(null);
                    setIntroLevel(currentFrontier);
                  }}
                  className="v3-btn v3-btn--primary v3-btn--small"
                >
                  {t("去挑戰 L")}{currentFrontier}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 03 Level Intro Right Slide-in Panel (460px width + dimmed backdrop) */}
      {activeIntroSpec && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(30, 28, 25, 0.18)",
            zIndex: 60,
            display: "flex",
            justifyContent: "flex-end",
          }}
          onClick={() => setIntroLevel(null)}
        >
          <aside
            className="anim-slide-right level-intro"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 460,
              height: "100%",
              backgroundColor: "var(--paper)",
              borderLeft: "1.5px solid var(--ink)",
              padding: "24px var(--panel-gutter)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 13,
                  color: "var(--muted)",
                }}
              >
                {t("關卡介紹")}
              </span>
              <button
                type="button"
                onClick={() => setIntroLevel(null)}
                style={{
                  width: 36,
                  height: 36,
                  border: "1.5px solid var(--ink)",
                  borderRadius: 6,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 14,
                }}
                aria-label={t("關閉關卡介紹")}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 88,
                  lineHeight: 1,
                  color: "var(--ink)",
                }}
              >
                {activeIntroSpec.code}
              </span>
              <div style={{ paddingBottom: 4 }}>
                <h3
                  style={{
                    fontFamily: "var(--font-huninn)",
                    fontWeight: 400,
                    fontSize: 32,
                    color: "var(--ink)",
                    lineHeight: 1.15,
                  }}
                >
                  {activeIntroSpec.title}
                </h3>
                <p style={{ fontSize: 14, color: "var(--muted)", marginTop: 2 }}>
                  {activeIntroSpec.formatLabel}
                </p>
              </div>
            </div>

            <div
              style={{
                borderTop: "1.5px solid var(--ink)",
                paddingTop: 10,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <p style={{ fontWeight: 700, fontSize: 15 }}>{t("學習目標")}</p>
              {activeIntroSpec.goals.map((g, idx) => (
                <div key={idx} style={{ display: "flex", gap: 12 }}>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      fontSize: 13,
                      color: "var(--muted)",
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <span style={{ fontSize: 15, color: "var(--ink)" }}>{g}</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 14 }}>
              {[
                [t("題數"), t("5 題")],
                [t("題目形式"), t("四選一")],
                [t("計分"), t("每題 20 分")],
                [t("通關門檻"), t("80 分")],
                [
                  t("你的最高分"),
                  typeof activeIntroHigh === "number" ? t("{0} 分", activeIntroHigh) : "—",
                ],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    borderTop: "1px solid var(--line)",
                    padding: "9px 0",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ color: "var(--muted)" }}>{k}</span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      color: "var(--ink)",
                    }}
                  >
                    {v}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                borderLeft: "4px solid var(--yellow)",
                padding: "2px 12px",
              }}
            >
              <p style={{ fontSize: 13, color: "var(--muted)" }}>
                {t("提醒：中途離開不會保留這次的作答進度")}
              </p>
            </div>

            {aiError && (
              <div
                style={{
                  backgroundColor: "var(--slate-light)",
                  border: "1px dashed var(--slate)",
                  borderRadius: 6,
                  padding: "8px 12px",
                  fontSize: 13,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span>{aiError}</span>
                {aiMissingKey && (
                  <button
                    type="button"
                    onClick={onOpenAISettings}
                    className="v3-btn v3-btn--secondary v3-btn--small"
                    style={{ alignSelf: "flex-start" }}
                  >
                    {t("開啟 AI 設定貼上 Key")}
                  </button>
                )}
              </div>
            )}

            <div style={{ flex: 1 }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  const lvl = activeIntroSpec.level;
                  setIntroLevel(null);
                  onStartLevel(lvl);
                }}
                className="v3-btn v3-btn--primary v3-btn--default"
                style={{ width: "100%" }}
              >
                {t("開始挑戰")}
              </button>

              <button
                type="button"
                disabled={aiGenerating || !online}
                onClick={() => handleGenerateAIQuestion(activeIntroSpec.level)}
                className="v3-btn v3-btn--secondary v3-btn--small"
                style={{ width: "100%" }}
              >
                {aiGenerating
                  ? t("AI 正在為本關命題中…")
                  : t("AI 即時出題加練（{0} 單題練習）", activeIntroSpec.code)}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
