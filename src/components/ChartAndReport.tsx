"use client";

import { useLanguage } from "@/components/LanguageProvider";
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
  const { t } = useLanguage();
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
            aria-label={t("紅 K 棒結構示意圖")}
            style={{ maxWidth: "100%", height: "auto" }}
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
              {t("最高價 {0} 元", chart.high)}
            </text>
            <text x="154" y="52" fill="#D7263D" fontSize="13" fontWeight="bold" fontFamily="sans-serif">
              {t("收盤價 {0} 元 ▲", chart.close)}
            </text>
            <text x="154" y="112" fill="#1E1C19" fontSize="13" fontWeight="bold" fontFamily="sans-serif">
              {t("開盤價 {0} 元", chart.open)}
            </text>
            <text x="154" y="140" fill="#6F6A62" fontSize="12.5" fontFamily="monospace">
              {t("最低價 {0} 元", chart.low)}
            </text>
          </svg>
        </div>
        {chart.caption && <p
          style={{
            fontSize: 12,
            color: "var(--muted)",
            fontFamily: "var(--font-mono)",
            borderTop: "1px solid var(--line)",
            paddingTop: 8,
          }}
        >
          {chart.caption}
        </p>}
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
            {t("量")}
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
      <div className="table-scroll" role="region" aria-label={t("股東權益報酬率比較表，可左右捲動")} tabIndex={0}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr style={{ borderBottom: "1.5px solid var(--ink)", color: "var(--muted)" }}>
              <th style={{ textAlign: "left", padding: "6px 8px" }}>{t("公司")}</th>
              <th style={{ textAlign: "right", padding: "6px 8px" }}>{t("稅後淨利")}</th>
              <th style={{ textAlign: "right", padding: "6px 8px" }}>{t("股東權益（淨值）")}</th>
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
      </div>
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
  const { t } = useLanguage();
  const [zoomed, setZoomed] = useState(false);

  const isBuy = report.rating.includes(t("買進"));

  function highlightClass(target: ReportHighlight) {
    return showHighlight && highlight === target ? "report-highlight" : undefined;
  }

  function renderReportSheet(inModal = false) {
    return (
      <div
        className="report-sheet"
        onClick={() => {
          if (!inModal) setZoomed(true);
        }}
        style={{
          position: "relative",
          width: "100%",
          minHeight: inModal ? 560 : 500,
          backgroundColor: "var(--white)",
          border: "1px solid var(--ink)",
          padding: "clamp(12px, 3vw, 22px)",
          cursor: inModal ? "default" : "zoom-in",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 12,
          overflow: "hidden",
        }}
      >
        {/* Top Masthead & Rating Box */}
        <div className="report-masthead"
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
              {t("個股研究報告 ・")} {report.sector}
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
            className={highlightClass("rating")}
            style={{
              border: "1.5px solid var(--ink)",
              padding: "6px 12px",
              backgroundColor: isBuy ? "#fff7f8" : "#f7f6f2",
              textAlign: "right",
              flexShrink: 0,
            }}
          >
            <p style={{ fontSize: 11, color: "var(--muted)" }}>{t("投資評等")}</p>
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
          className={highlightClass("price-strip")}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            border: "1px solid var(--line)",
            backgroundColor: "#faf8f3",
            padding: "8px 12px",
            gap: 8,
          }}
        >
          <div className={highlightClass("price-context")}>
            <p style={{ fontSize: 11, color: "var(--muted)" }}>{t("報告基準股價")}</p>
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
          <div className={highlightClass("price-context")}>
            <p style={{ fontSize: 11, color: "var(--muted)" }}>{t("12M 目標價")}</p>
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
            <p style={{ fontSize: 11, color: "var(--muted)" }}>{t("潛在空間")}</p>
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
        <div className={highlightClass("thesis")} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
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
              <li key={i} className={
                i === 0 ? highlightClass("revenue-summary") :
                  i === report.summaryPoints.length - 1 ? highlightClass("outlook-summary") : undefined
              }>
                {pt}
              </li>
            ))}
          </ul>
        </div>

        {/* Financial Forecast Table */}
        <div>
          <table
            className="report-table"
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
                  className={highlightClass("forecast-column")}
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
                  className={row.metric.includes(t("毛利率")) ? highlightClass("margin-row") : undefined}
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
                    className={highlightClass("forecast-column") ??
                      (row.metric.includes("EPS") ? highlightClass("forecast-eps") : undefined)}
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
        <div className={highlightClass("risk")}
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
          flexWrap: "wrap",
          gap: "4px 12px",
        }}
      >
        <span style={{ fontFamily: "var(--font-mono)", color: "var(--muted)" }}>
          {t("資料來源：")}{report.broker}{t("（教學模擬）")}　{report.date}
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
          {t("點圖片可放大 ⤢")}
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
            padding: 16,
          }}
        >
          <div
            className="scrollable-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t("投顧報告放大檢視")}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 740,
              backgroundColor: "var(--paper)",
              border: "1.5px solid var(--ink)",
              borderRadius: 6,
              boxShadow: "var(--shadow-modal)",
              padding: "var(--panel-gutter)",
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
                {t("投顧報告放大檢視 —")} {report.company} ({report.ticker})
              </span>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="v3-btn v3-btn--secondary v3-btn--small"
              >
                {t("關閉 ✕")}
              </button>
            </div>
            {renderReportSheet(true)}
          </div>
        </div>
      )}
    </div>
  );
}
