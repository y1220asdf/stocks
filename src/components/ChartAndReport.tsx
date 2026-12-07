"use client";

import React, { useState } from "react";
import {
  ChartVisualSpec,
  ReportClippingData,
  ReportHighlight,
} from "@/types/game";

/**
 * L2 / L3 Visual Chart Card (V3 Editorial Line Style)
 */
export function QuestionChartCard({ chart }: { chart: ChartVisualSpec }) {
  if (chart.kind === "candle-anatomy") {
    return (
      <div
        style={{
          width: "100%",
          backgroundColor: "var(--white)",
          border: "1.5px solid var(--ink)",
          padding: "16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 36,
            padding: "8px 0",
          }}
        >
          <svg
            width="280"
            height="156"
            viewBox="0 0 280 156"
            aria-label="紅 K 棒結構示意圖"
          >
            {/* Grid lines */}
            <line x1="20" y1="20" x2="260" y2="20" stroke="#DDD7CC" strokeDasharray="4 3" />
            <line x1="20" y1="48" x2="260" y2="48" stroke="#DDD7CC" strokeDasharray="4 3" />
            <line x1="20" y1="108" x2="260" y2="108" stroke="#DDD7CC" strokeDasharray="4 3" />
            <line x1="20" y1="136" x2="260" y2="136" stroke="#DDD7CC" strokeDasharray="4 3" />

            {/* Wick */}
            <line x1="115" y1="20" x2="115" y2="136" stroke="#D7263D" strokeWidth="3.5" />
            {/* Red Candle Body */}
            <rect
              x="91"
              y="48"
              width="48"
              height="60"
              rx="5"
              fill="#D7263D"
            />

            {/* Annotations */}
            <text x="154" y="24" fill="#6F6A62" fontSize="12.5" fontFamily="monospace">
              最高價 {chart.high} 元
            </text>
            <text x="154" y="52" fill="#D7263D" fontSize="13" fontWeight="bold" fontFamily="sans-serif">
              收盤價 {chart.close} 元 ▲
            </text>
            <text x="154" y="112" fill="#1E1C19" fontSize="13" fontWeight="bold" fontFamily="sans-serif">
              開盤價 {chart.open} 元
            </text>
            <text x="154" y="140" fill="#6F6A62" fontSize="12.5" fontFamily="monospace">
              最低價 {chart.low} 元
            </text>
          </svg>
        </div>
        <p
          style={{
            fontSize: 12,
            color: "var(--muted)",
            fontFamily: "var(--font-mono)",
            borderTop: "1px solid var(--line)",
            paddingTop: 8,
          }}
        >
          {chart.caption}
        </p>
      </div>
    );
  }

  if (chart.kind === "five-day-kbar") {
    const maxVol = Math.max(...chart.days.map((d) => d.volume), 1);
    const minP = Math.min(...chart.days.map((d) => d.low));
    const maxP = Math.max(...chart.days.map((d) => d.high));
    const pSpan = Math.max(maxP - minP, 1);

    const priceY = (p: number) => 12 + ((maxP - p) / pSpan) * 76;

    return (
      <div
        style={{
          width: "100%",
          backgroundColor: "var(--white)",
          border: "1.5px solid var(--ink)",
          padding: "14px 18px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <svg width="100%" height="168" viewBox="0 0 460 168">
          <line x1="36" y1="25" x2="430" y2="25" stroke="#DDD7CC" />
          <line x1="36" y1="60" x2="430" y2="60" stroke="#DDD7CC" />
          <line x1="36" y1="98" x2="430" y2="98" stroke="#1E1C19" strokeWidth="1" />

          <text x="4" y="29" fontSize="10.5" fill="#6F6A62" fontFamily="monospace">
            {maxP.toFixed(0)}
          </text>
          <text x="4" y="92" fontSize="10.5" fill="#6F6A62" fontFamily="monospace">
            {minP.toFixed(0)}
          </text>
          <text x="4" y="132" fontSize="10.5" fill="#6F6A62" fontFamily="sans-serif">
            量
          </text>

          {chart.days.map((d, idx) => {
            const cx = 86 + idx * 74;
            const isUp = d.close >= d.open;
            const color = isUp ? "#D7263D" : "#2DA866";
            const yHigh = priceY(d.high);
            const yLow = priceY(d.low);
            const yTop = priceY(Math.max(d.open, d.close));
            const yBot = priceY(Math.min(d.open, d.close));
            const bodyH = Math.max(5, yBot - yTop);

            const volH = Math.max(6, (d.volume / maxVol) * 38);
            const volY = 146 - volH;

            return (
              <g key={d.label}>
                {d.highlight && (
                  <rect
                    x={cx - 26}
                    y={6}
                    width={52}
                    height={144}
                    fill="rgba(255, 228, 92, 0.35)"
                    stroke="#D9B800"
                    strokeDasharray="4 2"
                  />
                )}
                <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth="2" />
                <rect
                  x={cx - 11}
                  y={yTop}
                  width={22}
                  height={bodyH}
                  rx="3"
                  fill={color}
                />
                <rect
                  x={cx - 11}
                  y={volY}
                  width={22}
                  height={volH}
                  fill={color}
                  opacity={d.highlight ? 1 : 0.72}
                />
                <text
                  x={cx}
                  y="162"
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight={d.highlight ? "bold" : "normal"}
                  fill="#1E1C19"
                  fontFamily="monospace"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
        <p
          style={{
            fontSize: 12,
            color: "var(--muted)",
            fontFamily: "var(--font-mono)",
            borderTop: "1px solid var(--line)",
            paddingTop: 6,
          }}
        >
          {chart.caption}
        </p>
      </div>
    );
  }

  // roe-comparison
  return (
    <div
      style={{
        width: "100%",
        backgroundColor: "var(--white)",
        border: "1.5px solid var(--ink)",
        padding: "14px 18px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
        <thead>
          <tr style={{ borderBottom: "1.5px solid var(--ink)", color: "var(--muted)" }}>
            <th style={{ textAlign: "left", padding: "6px 8px" }}>公司</th>
            <th style={{ textAlign: "right", padding: "6px 8px" }}>稅後淨利</th>
            <th style={{ textAlign: "right", padding: "6px 8px" }}>股東權益（淨值）</th>
            <th style={{ textAlign: "right", padding: "6px 8px" }}>EPS</th>
            <th style={{ textAlign: "right", padding: "6px 8px" }}>ROE</th>
          </tr>
        </thead>
        <tbody>
          {chart.rows.map((r) => (
            <tr key={r.company} style={{ borderBottom: "1px solid var(--line)" }}>
              <td style={{ padding: "9px 8px", fontWeight: 700 }}>{r.company}</td>
              <td
                style={{
                  padding: "9px 8px",
                  textAlign: "right",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {r.netIncome}
              </td>
              <td
                style={{
                  padding: "9px 8px",
                  textAlign: "right",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {r.equity}
              </td>
              <td
                style={{
                  padding: "9px 8px",
                  textAlign: "right",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {r.eps}
              </td>
              <td
                style={{
                  padding: "9px 8px",
                  textAlign: "right",
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  color: r.roe === "20%" ? "var(--red)" : "var(--ink)",
                }}
              >
                {r.roe}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ fontSize: 12, color: "var(--muted)" }}>{chart.caption}</p>
    </div>
  );
}

/**
 * L4 / L5 Research Report Clipping (Left pane of Report Question, clickable to zoom,
 * draws Yellow Answer Highlight + "↑ 答案在這裡" after answering!)
 */
export function ReportClippingPane({
  report,
  highlight,
  showHighlight,
}: {
  report: ReportClippingData;
  highlight?: ReportHighlight;
  showHighlight: boolean;
}) {
  const [zoomed, setZoomed] = useState(false);

  const isBuy = report.rating.includes("買進");

  function renderReportSheet(inModal = false) {
    return (
      <div
        onClick={() => {
          if (!inModal) setZoomed(true);
        }}
        style={{
          position: "relative",
          width: "100%",
          minHeight: inModal ? 560 : 500,
          backgroundColor: "var(--white)",
          border: "1px solid var(--ink)",
          padding: inModal ? "26px 30px" : "18px 20px",
          cursor: inModal ? "default" : "zoom-in",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 12,
          overflow: "hidden",
        }}
      >
        {/* Top Masthead & Rating Box */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            borderBottom: "2px solid var(--ink)",
            paddingBottom: 10,
          }}
        >
          <div>
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                color: "var(--muted)",
                letterSpacing: "0.03em",
              }}
            >
              個股研究報告 ・ {report.sector}
            </p>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 2, flexWrap: "wrap" }}>
              <span
                style={{
                  fontFamily: "var(--font-sans)",
                  fontWeight: 900,
                  fontSize: inModal ? 24 : 20,
                  color: "var(--ink)",
                  whiteSpace: "nowrap",
                }}
              >
                {report.company}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 14,
                  color: "var(--muted)",
                  whiteSpace: "nowrap",
                }}
              >
                ({report.ticker})
              </span>
            </div>
          </div>

          <div
            style={{
              border: "1.5px solid var(--ink)",
              padding: "6px 12px",
              backgroundColor: isBuy ? "#fff7f8" : "#f7f6f2",
              textAlign: "right",
              minWidth: 155,
            }}
          >
            <p style={{ fontSize: 11, color: "var(--muted)" }}>投資評等</p>
            <p
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: isBuy ? "var(--red)" : "var(--ink)",
              }}
            >
              {report.rating}
            </p>
          </div>
        </div>

        {/* Price / Target Price Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            border: "1px solid var(--line)",
            backgroundColor: "#faf8f3",
            padding: "8px 12px",
            gap: 8,
          }}
        >
          <div>
            <p style={{ fontSize: 11, color: "var(--muted)" }}>報告基準股價</p>
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              {report.currentPrice}
            </p>
          </div>
          <div>
            <p style={{ fontSize: 11, color: "var(--muted)" }}>12M 目標價</p>
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 15,
                color: "var(--ink)",
              }}
            >
              {report.targetPrice}
            </p>
          </div>
          <div>
            <p style={{ fontSize: 11, color: "var(--muted)" }}>潛在空間</p>
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 15,
                color: report.upside.startsWith("+") ? "var(--red)" : "var(--slate)",
              }}
            >
              {report.upside}
            </p>
          </div>
        </div>

        {/* Headline & Bullet Thesis */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h4
            style={{
              fontSize: inModal ? 16 : 14.5,
              fontWeight: 700,
              color: "var(--ink)",
              lineHeight: 1.4,
            }}
          >
            ■ {report.headline}
          </h4>
          <ul
            style={{
              paddingLeft: 18,
              display: "flex",
              flexDirection: "column",
              gap: 5,
              fontSize: inModal ? 14 : 13,
              color: "var(--ink)",
              lineHeight: 1.5,
            }}
          >
            {report.summaryPoints.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>

        {/* Financial Forecast Table */}
        <div>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: inModal ? 13.5 : 12.5,
            }}
          >
            <thead>
              <tr
                style={{
                  borderTop: "1.5px solid var(--ink)",
                  borderBottom: "1.5px solid var(--ink)",
                  backgroundColor: "#f3efe6",
                }}
              >
                <th style={{ textAlign: "left", padding: "6px 8px" }}>
                  {report.tableHeaders[0]}
                </th>
                <th
                  style={{
                    textAlign: "right",
                    padding: "6px 8px",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {report.tableHeaders[1]}
                </th>
                <th
                  style={{
                    textAlign: "right",
                    padding: "6px 8px",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {report.tableHeaders[2]}
                </th>
                <th
                  style={{
                    textAlign: "right",
                    padding: "6px 8px",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {report.tableHeaders[3]}
                </th>
              </tr>
            </thead>
            <tbody>
              {report.tableRows.map((row) => (
                <tr
                  key={row.metric}
                  style={{ borderBottom: "1px solid var(--line)" }}
                >
                  <td style={{ padding: "7px 8px", fontWeight: 500 }}>
                    {row.metric}
                  </td>
                  <td
                    style={{
                      padding: "7px 8px",
                      textAlign: "right",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {row.y1}
                  </td>
                  <td
                    style={{
                      padding: "7px 8px",
                      textAlign: "right",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {row.y2}
                  </td>
                  <td
                    style={{
                      padding: "7px 8px",
                      textAlign: "right",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                    }}
                  >
                    {row.y3}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Risk Footer */}
        <div
          style={{
            borderTop: "1px solid var(--line)",
            paddingTop: 8,
            fontSize: inModal ? 12.5 : 11.5,
            color: "var(--muted)",
            lineHeight: 1.45,
          }}
        >
          {report.riskNote}
        </div>

        {/* Answer Yellow Highlight Overlay (Figma 28:888 & 28:890) */}
        {showHighlight && highlight && (
          <>
            <div
              className="anim-fade"
              style={{
                position: "absolute",
                left: `${highlight.x}%`,
                top: `${highlight.y}%`,
                width: `${highlight.w}%`,
                height: `${highlight.h}%`,
                backgroundColor: "rgba(255, 228, 92, 0.42)",
                border: "3px solid var(--yellow-border)",
                pointerEvents: "none",
                zIndex: 5,
              }}
            />
            <div
              className="anim-fade"
              style={{
                position: "absolute",
                left: `${Math.min(Math.max(highlight.x + 2, 6), 56)}%`,
                top:
                  highlight.calloutPosition === "top"
                    ? `${Math.max(2, highlight.y - 7.5)}%`
                    : `${Math.min(91, highlight.y + highlight.h + 1.2)}%`,
                transform: "rotate(3deg)",
                pointerEvents: "none",
                zIndex: 6,
                backgroundColor: "rgba(250, 248, 243, 0.94)",
                padding: "1px 6px",
                borderRadius: 4,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-huninn)",
                  fontSize: 17,
                  color: "var(--red)",
                  whiteSpace: "nowrap",
                }}
              >
                {highlight.calloutPosition === "top" ? "↓ 答案在這裡" : "↑ 答案在這裡"}
              </span>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
      {renderReportSheet(false)}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 12,
        }}
      >
        <span style={{ fontFamily: "var(--font-mono)", color: "var(--muted)" }}>
          資料來源：{report.broker}（教學模擬）　{report.date}
        </span>
        <button
          type="button"
          onClick={() => setZoomed(true)}
          style={{
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            color: "var(--ink)",
            fontSize: 12,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          點圖片可放大 ⤢
        </button>
      </div>

      {zoomed && (
        <div
          onClick={() => setZoomed(false)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(30, 28, 25, 0.45)",
            zIndex: 110,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 740,
              backgroundColor: "var(--paper)",
              border: "1.5px solid var(--ink)",
              borderRadius: 6,
              boxShadow: "var(--shadow-modal)",
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 12,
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
                  fontFamily: "var(--font-mono)",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--muted)",
                }}
              >
                投顧報告放大檢視 — {report.company} ({report.ticker})
              </span>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="v3-btn v3-btn--secondary v3-btn--small"
              >
                關閉 ✕
              </button>
            </div>
            {renderReportSheet(true)}
          </div>
        </div>
      )}
    </div>
  );
}
