"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { useRef } from "react";
import type { QuizQuestion, StudyVisual, StudyVisualBlock } from "@/types/game";
import { QuestionChartCard, ReportClippingPane } from "./ChartAndReport";
import { CandleK } from "./SharedPrimitives";

type PlotData = Extract<StudyVisualBlock, { kind: "plot" }>;
const numberFormat = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 1 });

function StudyPlot({ plot }: { plot: PlotData }) {
  const width = 360;
  const min = plot.ticks[0];
  const max = plot.ticks[plot.ticks.length - 1];
  const plotLeft = 58;
  const plotRight = 342;
  const labelY = 151;
  const baseline = 130;
  const y = (value: number) => 22 + (max - value) / (max - min) * (baseline - 22);
  const bars = plot.series[0].style === "bar";
  const innerPad = bars ? 26 : plot.labels.length === 2 ? 25 : 8;
  const x = (index: number) => plotLeft + innerPad +
    index * (plotRight - plotLeft - 2 * innerPad) / (plot.labels.length - 1);
  const barWidth = Math.min(38, (plotRight - plotLeft) / plot.labels.length / 2);
  const description = plot.series.map(({ label, values }) =>
    `${label}：${values.map((value) => value === null ? "—" : numberFormat.format(value)).join("、")}`
  ).join("。");

  return (
    <div className="study-plot">
      <h4>{plot.title}</h4>
      {plot.series.length > 1 && (
        <div className="study-plot-legend">
          {plot.series.map(({ label }, index) => (
            <span key={label}><i className={index === 0 ? "study-series-primary" : "study-series-secondary"} />{label}</span>
          ))}
        </div>
      )}
      <svg viewBox={`0 0 ${width} 160`} role="img" aria-label={`${plot.title}。${description}`}>
        {plot.ticks.map((value) => (
          <g key={value}>
            <line x1={plotLeft} y1={y(value)} x2={plotRight} y2={y(value)} stroke="var(--line)" />
            <text x={plotLeft - 7} y={y(value) + 4} textAnchor="end" className="study-chart-axis">
              {numberFormat.format(value)}
            </text>
          </g>
        ))}
        {plot.labels.map((label, index) => label && (
          <text key={index} x={x(index)} y={labelY} textAnchor={index === 0 && plot.labels.length > 5 ? "start" : index === plot.labels.length - 1 && plot.labels.length > 5 ? "end" : "middle"} className="study-chart-axis">
            {label}
          </text>
        ))}
        {plot.series.map((series, index) => {
          const color = index === 0 ? "var(--red)" : "var(--slate)";
          const points = series.values.flatMap((value, index) =>
            value === null ? [] : [{ value, index, x: x(index), y: y(value) }]
          );
          return (
            <g key={series.label}>
              {series.style !== "bar" && (
                <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} fill="none"
                  stroke={color} strokeWidth={2.5} strokeLinejoin="round"
                  strokeDasharray={series.style === "dashed" ? "6 5" : undefined} />
              )}
              {points.map((point) => (
                <g key={point.index}>
                  {series.style === "bar" ? (
                    <rect x={point.x - barWidth / 2} y={point.y} width={barWidth}
                      height={baseline - point.y} rx={2} stroke="var(--slate)"
                      fill={series.forecastFrom !== undefined && point.index >= series.forecastFrom ? "var(--slate-light)" : "var(--slate)"} />
                  ) : plot.showValues && <circle cx={point.x} cy={point.y} r={3.5} fill={color} />}
                  {plot.showValues && (
                    <text x={point.x} y={point.y - 7} textAnchor="middle" className="study-chart-value">
                      {numberFormat.format(point.value)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function StudyBlock({ block }: { block: StudyVisualBlock }) {
  const { t } = useLanguage();
  switch (block.kind) {
    case "metrics":
      return (
        <dl className="study-metrics">
          {block.items.map(({ label, value, accent }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className={accent ? "study-metric-accent" : undefined}>{value}</dd>
            </div>
          ))}
        </dl>
      );
    case "text":
      return (
        <div className="study-text">
          {block.title && <h4>{block.title}</h4>}
          {block.list
            ? <ul>{block.paragraphs.map((text) => <li key={text}>{text}</li>)}</ul>
            : block.paragraphs.map((text) => <p key={text}>{text}</p>)}
        </div>
      );
    case "table":
      return (
        <>
          <table className="study-table">
            <caption>{block.title}</caption>
            <thead><tr>{block.headings.map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
            <tbody>{block.rows.map(([label, ...cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((cell, index) => <td key={index}>{cell}</td>)}
              </tr>
            ))}</tbody>
          </table>
          {block.note && <p className="study-note">{block.note}</p>}
        </>
      );
    case "candles":
      return (
        <div className="study-candles">
          <div><CandleK status="Up" scale={2} neutralLabel /><span>{t("紅 K")}</span></div>
          <div><CandleK status="Down" scale={2} neutralLabel /><span>{t("綠 K")}</span></div>
        </div>
      );
    case "candle-anatomy":
      return (
        <QuestionChartCard chart={{ ...block, caption: "" }} />
      );
    case "split-bar":
      return (
        <div className="study-split-bar">
          {block.parts.map(({ label, value }) => (
            <div key={label} style={{ flex: value / block.total }}>{label}</div>
          ))}
        </div>
      );
    case "plot":
      return <StudyPlot plot={block} />;
  }
}

function StudySheet({ visual, showHighlight }: { visual: StudyVisual; showHighlight: boolean }) {
  return (
    <div className="study-sheet">
      <header>
        {visual.label && <p className="study-note">{visual.label}</p>}
        <h3>{visual.title}</h3>
      </header>
      {visual.blocks.map((block, index) => (
        <div key={block.key ?? index} className={
          showHighlight && block.key && visual.highlight?.includes(block.key) ? "study-block report-highlight" : "study-block"
        }>
          <StudyBlock block={block} />
        </div>
      ))}
      {visual.note && <p className="study-note">{visual.note}</p>}
    </div>
  );
}

export function QuestionStudyVisual({ question, submitted }: { question: QuizQuestion; submitted: boolean }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  // 新舊題庫的圖表與報告欄位不同。解析用的重點標示統一等交卷後再顯示。
  const visual = question.studyVisual;
  if (question.report) {
    return <ReportClippingPane report={question.report} highlight={question.highlight} showHighlight={submitted} />;
  }
  if (question.chart) return <QuestionChartCard chart={question.chart} />;
  if (!visual) return null;
  if (question.type !== "report") return <StudySheet visual={visual} showHighlight={submitted} />;

  return (
    <>
      <StudySheet visual={visual} showHighlight={submitted} />
      <div className="study-zoom-action">
        <button type="button" className="v3-btn v3-btn--secondary v3-btn--small" onClick={() => dialog.current?.showModal()}>
          {t("放大報告 ⤢")}
        </button>
      </div>
      <dialog ref={dialog} className="study-dialog" aria-label={t("投顧報告放大檢視")}>
        <form method="dialog" className="study-dialog-close">
          <button className="v3-btn v3-btn--secondary v3-btn--small">{t("關閉 ✕")}</button>
        </form>
        <StudySheet visual={visual} showHighlight={submitted} />
      </dialog>
    </>
  );
}
