"use client";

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
  const clearedCount = progress.clearedLevels.length;
  const nextLevel = Math.min(5, clearedCount + 1) as 1 | 2 | 3 | 4 | 5;
  const primaryCtaLabel = clearedCount === 0 ? "開始第一關" : `繼續挑戰 L${nextLevel}`;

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
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "48px 80px 64px",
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
        <div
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
            AI × 股市學習遊戲 ・ 給完全新手
          </p>

          <h1
            style={{
              fontFamily: "var(--font-huninn)",
              fontWeight: 400,
              fontSize: 76,
              lineHeight: 1.18,
              color: "var(--ink)",
              letterSpacing: "-0.01em",
            }}
          >
            用闖關，
            <br />
            看懂股市
          </h1>

          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: "var(--muted)",
            }}
          >
            5 個關卡，從「股票是什麼」一路到讀懂投顧報告！
            <br />
            每題答完立刻看解析，答錯的題目自動收進錯題紀錄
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
              看看怎麼玩
            </a>
          </div>

          <div style={{ flex: 1, minHeight: 48 }} />

          {/* 01 / 02 / 03 Highlights */}
          <div>
            {[
              {
                num: "01",
                title: "五關循序解鎖",
                desc: "每關 5 題，拿到 80 分就解鎖下一關",
              },
              {
                num: "02",
                title: "每題即時解析",
                desc: "答完馬上知道為什麼，不用等到最後",
              },
              {
                num: "03",
                title: "錯題自動收錄",
                desc: "答錯的題目進錯題紀錄，答對就標記已複習",
              },
            ].map((item) => (
              <div
                key={item.num}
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
        <div
          style={{
            width: 520,
            height: 600,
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
                top: topY,
                width: 520,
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
              width: 520,
              height: 560,
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "absolute",
              left: 250,
              top: 52,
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
              5 關，一路漲上去！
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
                style={{ position: "absolute", left, top }}
              >
                L{lvl}
              </button>
            );
          })}

          {/* Mascot 小白 in bottom-right of Hero */}
          <div
            style={{
              position: "absolute",
              right: -12,
              bottom: -24,
            }}
          >
            <Mascot size={220} rotateDeg={8} />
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
            padding: "72px 80px 84px",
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
                fontSize: 44,
                color: "var(--ink)",
              }}
            >
              怎麼玩？四個步驟就上手
            </h2>
          </div>

          {/* 4 Step Cards with Mini UI Thumbnails */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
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
                    <p style={{ fontSize: 10, color: "var(--muted)" }}>你的學習股價</p>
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
                    現在在這裡 ↓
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
                <span style={{ fontWeight: 700, fontSize: 18 }}>選關卡</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                從 L1 開始，通關才會解鎖下一關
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
                  Q2 下列何者最能說明「股票」？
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
                    A 向公司借錢的憑證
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
                    B 持有公司部分所有權的憑證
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
                    C 銀行存款的一種
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>02</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>答題</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                每關 5 題四選一，看不懂的詞點底線看白話解釋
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
                    B 持有公司部分所有權 ✓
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
                    A 向公司借錢的憑證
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
                    這題先套牢，答對就解套
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>03</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>看解析</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                每題答完立刻揭曉，答錯的題目先套牢在錯題紀錄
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
                  <span style={{ fontFamily: "var(--font-huninn)", fontSize: 15 }}>錯題紀錄</span>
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
                    待複習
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
                  <span>L1 股票代表的意義？</span>
                  <span
                    style={{
                      border: "1px solid var(--slate)",
                      color: "var(--slate)",
                      borderRadius: 4,
                      padding: "1px 5px",
                      fontSize: 10,
                    }}
                  >
                    待複習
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
                  <span>L2 K 線紅色代表？</span>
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
                    ✓ 已複習
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>04</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>複習錯題</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>
                錯題再答對一次，就標記為已複習
              </p>
            </div>
          </div>

          {/* Rules Table & K-bar Legend */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
              gap: 56,
              marginTop: 8,
            }}
          >
            {/* Left: Rules Table */}
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>規則</h3>
              {[
                ["關卡", "5 關，循序解鎖"],
                ["每關題數", "5 題，四選一"],
                ["計分", "每題 20 分"],
                ["通關門檻", "80 分"],
                ["沒通過", "可以重新挑戰"],
                ["中途離開", "不保留這次的進度"],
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
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>看懂 K 棒進度</h3>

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
                    答對＝紅 K
                  </p>
                  <p style={{ fontSize: 14, color: "var(--muted)" }}>學習股價 +20</p>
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
                    答錯＝綠 K
                  </p>
                  <p style={{ fontSize: 14, color: "var(--muted)" }}>
                    這題會進錯題紀錄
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
                  台股是「紅漲綠跌」，跟美股剛好相反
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
