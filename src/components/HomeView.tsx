"use client";

import { useLanguage } from "@/components/LanguageProvider";
import React from "react";
import { GameProgress } from "@/types/game";
import { CandleK, Mascot } from "./SharedPrimitives";

export function HomeView({
  progress,
  demoMode,
  onStartGame,
}: {
  progress: GameProgress;
  demoMode: boolean;
  onStartGame: (openLevelIntro?: 1 | 2 | 3 | 4 | 5) => void;
}) {
  const { t } = useLanguage();
  const clearedCount = progress.clearedLevels.length;
  const nextLevel = Math.min(5, clearedCount + 1) as 1 | 2 | 3 | 4 | 5;
  const primaryCtaLabel = clearedCount === 0 ? t("開始第一關") : t("繼續挑戰 L{0}", nextLevel);

  function getPreviewStatus(lvl: 1 | 2 | 3 | 4 | 5): "Cleared" | "Current" | "Locked" {
    if (progress.clearedLevels.includes(lvl)) return "Cleared";
    if (demoMode || lvl === 1 || progress.clearedLevels.includes((lvl - 1) as 1 | 2 | 3 | 4)) {
      return lvl === nextLevel ? "Current" : "Cleared";
    }
    return "Locked";
  }

  return (
    <div style={{ width: "100%", backgroundColor: "var(--paper)" }}>
      {/* Hero Section (First Fold) */}
      <section
        className="home-hero"
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "48px var(--wide-gutter) 64px",
          display: "flex",
          gap: 56,
          alignItems: "flex-start",
          justifyContent: "space-between",
          position: "relative",
          minHeight: 720,
          flexWrap: "wrap",
        }}
      >
        {/* Left Hero Copy */}
        <div className="hero-copy"
          style={{
            flex: "1 1 460px",
            maxWidth: 544,
            display: "flex",
            flexDirection: "column",
            gap: 18,
            minHeight: 620,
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
            {t("AI × 股市學習遊戲 ・ 給完全新手")}
          </p>

          <h1
            style={{
              fontFamily: "var(--font-huninn)",
              fontWeight: 400,
              fontSize: "var(--hero-heading-size, clamp(46px, 8vw, 76px))",
              lineHeight: 1.18,
              color: "var(--ink)",
              letterSpacing: "-0.01em",
            }}
          >
            {t("用闖關，")}
            <br />
            {t("看懂股市")}
          </h1>

          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: "var(--muted)",
            }}
          >
            {t("5 個關卡，從「股票是什麼」一路到讀懂投顧報告！")}
            <br />
            {t("每題答完立刻看解析，答錯的題目自動收進錯題紀錄")}
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
            <button
              type="button"
              onClick={() => onStartGame(nextLevel)}
              className="v3-btn v3-btn--primary v3-btn--default"
            >
              {primaryCtaLabel}
            </button>
            <a
              href="#how-to-play"
              className="v3-btn v3-btn--secondary v3-btn--default"
            >
              {t("看看怎麼玩")}
            </a>
          </div>

          <div className="hero-spacer" />

          {/* 01 / 02 / 03 Highlights */}
          <div>
            {[
              {
                num: "01",
                title: t("五關循序解鎖"),
                desc: t("每關 5 題，拿到 80 分就解鎖下一關"),
              },
              {
                num: "02",
                title: t("每題即時解析"),
                desc: t("答完馬上知道為什麼，不用等到最後"),
              },
              {
                num: "03",
                title: t("錯題自動收錄"),
                desc: t("答錯的題目進錯題紀錄，答對就標記已複習"),
              },
            ].map((item) => (
              <div
                key={item.num}
                className="hero-feature"
                style={{
                  borderTop: "1px solid var(--line)",
                  padding: "12px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontWeight: 700,
                    fontSize: 14,
                    color: "var(--ink)",
                  }}
                >
                  {item.num}
                </span>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: 16,
                    color: "var(--ink)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.title}
                </span>
                <span style={{ fontSize: 14, color: "var(--muted)" }}>
                  {item.desc}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Path Preview + Mascot 小白 */}
        <div className="hero-preview"
          style={{
            width: "min(100%, 520px)",
            aspectRatio: "520 / 600",
            position: "relative",
            flexShrink: 0,
          }}
        >
          {[150, 250, 350, 450].map((topY) => (
            <div
              key={topY}
              style={{
                position: "absolute",
                left: 0,
                top: `${(topY / 600) * 100}%`,
                width: "100%",
                height: 1,
                backgroundColor: "var(--line)",
              }}
            />
          ))}

          <img
            src="/assets/hero-path-line.svg"
            alt=""
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              height: "auto",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "absolute",
              right: "14%",
              top: "8%",
              transform: "rotate(-4deg)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-huninn)",
                fontSize: 18,
                color: "var(--red)",
              }}
            >
              {t("5 關，一路漲上去！")}
            </span>
          </div>

          {(
            [
              { lvl: 1 as const, left: 6, top: 436 },
              { lvl: 2 as const, left: 122, top: 372 },
              { lvl: 3 as const, left: 232, top: 292 },
              { lvl: 4 as const, left: 342, top: 212 },
              { lvl: 5 as const, left: 452, top: 122 },
            ] as const
          ).map(({ lvl, left, top }) => {
            const st = getPreviewStatus(lvl);
            const cls =
              st === "Current"
                ? "v3-level-tag v3-level-tag--current"
                : st === "Cleared"
                  ? "v3-level-tag v3-level-tag--cleared"
                  : "v3-level-tag v3-level-tag--locked";
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => onStartGame(st === "Locked" ? undefined : lvl)}
                className={cls}
                style={{ position: "absolute", left: `calc((100% - var(--hero-tag-size)) * ${left / 452})`, top: `${top / 6}%` }}
              >
                L{lvl}
              </button>
            );
          })}

          {/* Mascot 小白 in bottom-right of Hero */}
          <div
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
            }}
          >
            <Mascot size="clamp(130px, 34vw, 220px)" rotateDeg={8} />
          </div>
        </div>
      </section>

      {/* #how-to-play Section */}
      <section
        id="how-to-play"
        style={{
          borderTop: "1.5px solid var(--ink)",
          width: "100%",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "clamp(40px, 6vw, 72px) var(--wide-gutter) clamp(48px, 7vw, 84px)",
            display: "flex",
            flexDirection: "column",
            gap: 40,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 13,
                color: "var(--muted)",
              }}
            >
              HOW TO PLAY
            </p>
            <h2
              style={{
                fontFamily: "var(--font-huninn)",
                fontWeight: 400,
                fontSize: "clamp(30px, 5vw, 44px)",
                color: "var(--ink)",
              }}
            >
              {t("怎麼玩？四個步驟就上手")}
            </h2>
          </div>

          {/* 4 Step Cards with Mini UI Thumbnails */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
              gap: 24,
              width: "100%",
            }}
          >
            {/* Step 01 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
              <div
                style={{
                  height: 164,
                  border: "1px solid var(--ink)",
                  borderRadius: 6,
                  backgroundColor: "var(--paper)",
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <div>
                    <p style={{ fontSize: 10, color: "var(--muted)" }}>{t("你的學習股價")}</p>
                    <p
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: 30,
                        lineHeight: 1,
                      }}
                    >
                      180
                    </p>
                  </div>
                  <span style={{ fontFamily: "var(--font-huninn)", fontSize: 12, color: "var(--red)" }}>
                    {t("現在在這裡 ↓")}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 10, justifyContent: "space-between" }}>
                  <span
                    style={{
                      padding: "4px 7px",
                      borderRadius: 4,
                      backgroundColor: "var(--ink)",
                      color: "var(--white)",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      fontSize: 11,
                    }}
                  >
                    L1
                  </span>
                  <span
                    style={{
                      padding: "4px 7px",
                      borderRadius: 4,
                      backgroundColor: "var(--ink)",
                      color: "var(--white)",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      fontSize: 11,
                    }}
                  >
                    L2
                  </span>
                  <span
                    style={{
                      padding: "6px 9px",
                      borderRadius: 4,
                      backgroundColor: "var(--yellow)",
                      border: "1.5px solid var(--ink)",
                      boxShadow: "2px 2px 0 var(--ink)",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      fontSize: 12,
                    }}
                  >
                    L3
                  </span>
                  <span
                    style={{
                      padding: "4px 7px",
                      borderRadius: 4,
                      border: "1px dashed var(--muted)",
                      color: "var(--muted)",
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                    }}
                  >
                    L4
                  </span>
                  <span
                    style={{
                      padding: "4px 7px",
                      borderRadius: 4,
                      border: "1px dashed var(--muted)",
                      color: "var(--muted)",
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                    }}
                  >
                    L5
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>01</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>{t("選關卡")}</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                {t("從 L1 開始，通關才會解鎖下一關")}
              </p>
            </div>

            {/* Step 02 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
              <div
                style={{
                  height: 164,
                  border: "1px solid var(--ink)",
                  borderRadius: 6,
                  backgroundColor: "var(--paper)",
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <p style={{ fontFamily: "var(--font-huninn)", fontSize: 13 }}>
                  {t("Q1 購買一家公司的股票，代表什麼意思？")}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div
                    style={{
                      backgroundColor: "var(--white)",
                      border: "1px solid var(--ink)",
                      borderRadius: 4,
                      padding: "4px 8px",
                      fontSize: 11,
                    }}
                  >
                    {t("A 借錢給這家公司")}
                  </div>
                  <div
                    style={{
                      backgroundColor: "var(--yellow)",
                      border: "1.5px solid var(--ink)",
                      boxShadow: "2px 2px 0 var(--ink)",
                      borderRadius: 4,
                      padding: "4px 8px",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {t("B 擁有這家公司的一部分所有權")}
                  </div>
                  <div
                    style={{
                      backgroundColor: "var(--white)",
                      border: "1px solid var(--ink)",
                      borderRadius: 4,
                      padding: "4px 8px",
                      fontSize: 11,
                    }}
                  >
                    {t("C 成為這家公司的員工")}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>02</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>{t("答題")}</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                {t("每關 5 題四選一，看不懂的詞點底線看白話解釋")}
              </p>
            </div>

            {/* Step 03 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
              <div
                style={{
                  height: 164,
                  border: "1px solid var(--ink)",
                  borderRadius: 6,
                  backgroundColor: "var(--paper)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                }}
              >
                <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
                  <div
                    style={{
                      backgroundColor: "var(--red-light)",
                      border: "1.5px solid var(--red)",
                      borderRadius: 4,
                      padding: "5px 8px",
                      fontSize: 11,
                      color: "var(--red-dark)",
                      fontWeight: 700,
                    }}
                  >
                    {t("B 擁有這家公司的一部分所有權 ✓")}
                  </div>
                  <div
                    style={{
                      backgroundColor: "var(--slate-light)",
                      border: "1px dashed var(--slate)",
                      borderRadius: 4,
                      padding: "5px 8px",
                      fontSize: 11,
                      color: "var(--slate)",
                      textDecoration: "line-through",
                    }}
                  >
                    {t("A 借錢給這家公司")}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: "var(--slate-light)",
                    borderTop: "1px solid var(--slate)",
                    padding: "8px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Mascot size={24} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--slate-dark)" }}>
                    {t("這題先套牢，答對就解套")}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>03</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>{t("看解析")}</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                {t("每題答完立刻揭曉，答錯的題目先套牢在錯題紀錄")}
              </p>
            </div>

            {/* Step 04 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
              <div
                style={{
                  height: 164,
                  border: "1px solid var(--ink)",
                  borderRadius: 6,
                  backgroundColor: "var(--paper)",
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: "var(--font-huninn)", fontSize: 15 }}>{t("錯題紀錄")}</span>
                  <span
                    style={{
                      fontSize: 10,
                      backgroundColor: "var(--yellow)",
                      border: "1px solid var(--ink)",
                      borderRadius: 4,
                      padding: "1px 6px",
                      fontWeight: 700,
                    }}
                  >
                    {t("待複習")}
                  </span>
                </div>
                <div
                  style={{
                    borderTop: "1px solid var(--ink)",
                    paddingTop: 7,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 11,
                  }}
                >
                  <span>{t("L1 股票代表的意義？")}</span>
                  <span
                    style={{
                      border: "1px solid var(--slate)",
                      color: "var(--slate)",
                      borderRadius: 4,
                      padding: "1px 5px",
                      fontSize: 10,
                    }}
                  >
                    {t("待複習")}
                  </span>
                </div>
                <div
                  style={{
                    borderTop: "1px solid var(--line)",
                    paddingTop: 7,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 11,
                    color: "var(--muted)",
                  }}
                >
                  <span>{t("L2 綠 K 線代表什麼？")}</span>
                  <span
                    style={{
                      border: "1px solid var(--red)",
                      color: "var(--red)",
                      borderRadius: 4,
                      padding: "1px 5px",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    {t("✓ 已複習")}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>04</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>{t("複習錯題")}</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                {t("錯題再答對一次，就標記為已複習")}
              </p>
            </div>
          </div>

          {/* Rules Table & K-bar Legend */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
              gap: 56,
              marginTop: 8,
            }}
          >
            {/* Left: Rules Table */}
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{t("規則")}</h3>
              {[
                [t("關卡"), t("5 關，循序解鎖")],
                [t("每關題數"), t("5 題，四選一")],
                [t("計分"), t("每題 20 分")],
                [t("通關門檻"), t("80 分")],
                [t("沒通過"), t("可以重新挑戰")],
                [t("中途離開"), t("不保留這次的進度")],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    borderTop: "1px solid var(--line)",
                    padding: "10px 0",
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 15,
                  }}
                >
                  <span style={{ color: "var(--muted)" }}>{k}</span>
                  <span style={{ fontWeight: 700, color: "var(--ink)" }}>{v}</span>
                </div>
              ))}
            </div>

            {/* Right: K-bar Legend */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>{t("看懂 K 棒進度")}</h3>

              <div
                style={{
                  borderTop: "1px solid var(--line)",
                  padding: "12px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                <CandleK status="Up" scale={1.4} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 17, color: "var(--red)" }}>
                    {t("答對＝紅 K")}
                  </p>
                  <p style={{ fontSize: 14, color: "var(--muted)" }}>{t("學習股價 +20")}</p>
                </div>
              </div>

              <div
                style={{
                  borderTop: "1px solid var(--line)",
                  padding: "12px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                <CandleK status="Down" scale={1.4} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 17, color: "var(--green)" }}>
                    {t("答錯＝綠 K")}
                  </p>
                  <p style={{ fontSize: 14, color: "var(--muted)" }}>
                    {t("這題會進錯題紀錄")}
                  </p>
                </div>
              </div>

              <div
                style={{
                  borderLeft: "4px solid var(--yellow)",
                  padding: "2px 12px",
                }}
              >
                <p
                  style={{
                    fontFamily: "var(--font-huninn)",
                    fontSize: 15,
                    color: "var(--muted)",
                  }}
                >
                  {t("台股是「紅漲綠跌」，跟美股剛好相反")}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom CTA */}
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 12 }}>
            <button
              type="button"
              onClick={() => onStartGame(nextLevel)}
              className="v3-btn v3-btn--primary v3-btn--default"
            >
              {primaryCtaLabel}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
