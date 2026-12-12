"use client";

import { LanguageSelect, useLanguage } from "@/components/LanguageProvider";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { InstallAppButton, useOnline } from "./PwaControls";
import {
  type AITutorReply,
  matchesAIBookmark,
  removeAIBookmark,
  saveAIBookmark,
  useAIBookmarks,
} from "@/lib/aiBookmarks";
import { GlossaryTerm, QuizQuestion } from "@/types/game";
import {
  DEFAULT_AI_BASE_URL,
  DEFAULT_AI_MODEL,
  LocalAIConfig,
  loadLocalAIConfig,
  saveLocalAIConfig,
} from "@/lib/storage";

/**
 * Shared/Mascot 小白 — exact 4-layer Figma vector composition
 */
export function Mascot({
  size = 36,
  rotateDeg = 0,
}: {
  size?: number | string;
  rotateDeg?: number;
}) {
  const { t } = useLanguage();
  return (
    <div
      style={{
        width: size,
        height: size,
        position: "relative",
        flexShrink: 0,
        transform: rotateDeg ? `rotate(${rotateDeg}deg)` : undefined,
      }}
      aria-label={t("小白")}
    >
      {/* spirit body */}
      <div
        style={{
          position: "absolute",
          inset: "20% 18.29% 16.67% 17.86%",
        }}
      >
        <img
          src="/assets/mascot-spirit.svg"
          alt=""
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>
      {/* growth arrow */}
      <div
        style={{
          position: "absolute",
          inset: "39.58% 8.33% 40.83% 70%",
        }}
      >
        <img
          src="/assets/mascot-growth-arrow.svg"
          alt=""
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>
      {/* holding hand */}
      <div
        style={{
          position: "absolute",
          inset: "54.95% 21.24% 37.85% 72.5%",
        }}
      >
        <img
          src="/assets/mascot-holding-hand.svg"
          alt=""
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>
      {/* mint sparkle */}
      <div
        style={{
          position: "absolute",
          inset: "26.25% 17.08% 64.58% 73.75%",
        }}
      >
        <img
          src="/assets/mascot-mint-sparkle.svg"
          alt=""
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>
    </div>
  );
}

/**
 * Shared/Candle（K 棒） — Up (紅 K) / Down (綠 K) / Pending (虛線)
 */
export function CandleK({
  status = "Pending",
  scale = 1,
  animate = false,
  neutralLabel = false,
}: {
  status: "Up" | "Down" | "Pending";
  scale?: number;
  animate?: boolean;
  neutralLabel?: boolean;
}) {
  const { t } = useLanguage();
  const w = 16 * scale;
  const h = 44 * scale;
  const wickW = 2 * scale;
  const wickLeft = 7 * scale;
  const radius = 4 * scale;

  const isPending = status === "Pending";
  const isDown = status === "Down";

  const wickColor = isPending
    ? "var(--pending-line)"
    : isDown
      ? "var(--green)"
      : "var(--red-candle)";

  const bodyHeight = (isPending ? 20 : 26) * scale;
  const bodyTop = (isDown ? 12 : 9) * scale;

  return (
    <div
      className={animate && !isPending ? "anim-candle" : undefined}
      style={{
        width: w,
        height: h,
        position: "relative",
        flexShrink: 0,
      }}
      aria-hidden={neutralLabel || undefined}
      aria-label={neutralLabel ? undefined : isPending ? t("待作答") : isDown ? t("綠 K（答錯）") : t("紅 K（答對）")}
    >
      <div
        style={{
          position: "absolute",
          left: wickLeft,
          top: 0,
          width: wickW,
          height: h,
          backgroundColor: wickColor,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: bodyTop,
          width: w,
          height: bodyHeight,
          borderRadius: radius,
          backgroundColor: isPending ? "var(--white)" : wickColor,
          border: isPending ? `${2 * scale}px dashed var(--pending-line)` : "none",
        }}
      />
    </div>
  );
}

/**
 * Top Navigation Bar (01 首頁 / 02 地圖 / 07 收盤報告 / 08 錯題紀錄)
 */
export function TopHeader({
  activeTab,
  onNavigate,
  onOpenReset,
  onOpenAISettings,
  aiReady,
  demoMode,
}: {
  activeTab: "home" | "map" | "wrong" | "bookmarks";
  onNavigate: (tab: "home" | "map" | "wrong" | "bookmarks") => void;
  onOpenReset: () => void;
  onOpenAISettings: () => void;
  aiReady: boolean;
  demoMode?: boolean;
}) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerId = useId();

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    // 斷點須和 globals.css 一致，切換成較寬的版面時要關閉抽屜並解除捲動限制。
    const phone = window.matchMedia("(width < 600px)");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerCloseRef.current?.focus();

    // 抽屜開啟時讓 Tab 留在選單內。若另有原生對話框開啟，就交由它處理鍵盤操作。
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const buttons = Array.from(drawerRef.current.querySelectorAll<HTMLButtonElement>("button:not([disabled])"))
        .filter((button) => button.getClientRects().length > 0);
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const active = document.activeElement;
      if (active === (event.shiftKey ? first : last) || !drawerRef.current.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }

    function handleSizeChange(event: MediaQueryListEvent) {
      if (!event.matches) setMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    phone.addEventListener("change", handleSizeChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      phone.removeEventListener("change", handleSizeChange);
    };
  }, [closeMenu, menuOpen]);

  function selectMenuAction(action: () => void) {
    if (menuOpen) closeMenu();
    action();
  }

  return (
    <header
      className="site-header"
      style={{
        width: "100%",
        borderBottom: "1.5px solid var(--ink)",
        backgroundColor: "var(--paper)",
        padding: "12px var(--page-gutter)",
      }}
    >
      <button
        type="button"
        className="site-brand"
        onClick={() => selectMenuAction(() => onNavigate("home"))}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "var(--site-brand-gap, 8px)",
        }}
      >
        <Mascot size="var(--site-brand-mascot-size, 36px)" />
        <span
          style={{
            fontFamily: "var(--font-huninn)",
            fontSize: 24,
            color: "var(--ink)",
            lineHeight: 1.1,
          }}
        >
          {t("白股精")}
        </span>
        {demoMode && (
          <span
            className="site-demo-badge"
            style={{
              marginLeft: 6,
              padding: "2px 7px",
              fontSize: 11,
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              backgroundColor: "var(--yellow)",
              border: "1px solid var(--ink)",
              borderRadius: 6,
              color: "var(--ink)",
            }}
          >
            {t("?demo 全解鎖")}
          </span>
        )}
      </button>

      <LanguageSelect />
      <button
        ref={menuButtonRef}
        type="button"
        className="site-menu-toggle"
        aria-label={t("主選單")}
        aria-haspopup="dialog"
        aria-controls={drawerId}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(true)}
      >
        <span className="site-menu-icon" aria-hidden="true"><span /></span>
      </button>

      {menuOpen && <div className="site-menu-backdrop" aria-hidden="true" onClick={closeMenu} />}
      <div
        id={drawerId}
        className="site-menu-panel"
        ref={drawerRef}
        data-menu-open={menuOpen}
        role={menuOpen ? "dialog" : undefined}
        aria-modal={menuOpen || undefined}
        aria-label={menuOpen ? t("主選單") : undefined}
      >
        <div className="site-menu-heading">
          <div>
            <p>{t("主選單")}</p>
            {demoMode && <span className="site-mobile-demo">{t("?demo 全解鎖")}</span>}
          </div>
          <button
            ref={drawerCloseRef}
            type="button"
            className="site-menu-close"
            aria-label={t("關閉選單")}
            onClick={closeMenu}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <nav className="site-nav" aria-label={t("主選單")}>
          {([
            ["map", t("學習地圖")],
            ["wrong", t("錯題紀錄")],
            ["bookmarks", t("AI 書籤")],
          ] as const).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              className="site-nav-tab"
              aria-current={activeTab === tab ? "page" : undefined}
              onClick={() => selectMenuAction(() => onNavigate(tab))}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => selectMenuAction(onOpenAISettings)}
            style={{
              border: "1px solid var(--line)",
              borderRadius: 6,
              padding: "5px 10px",
              fontSize: 13,
              fontWeight: 500,
              color: aiReady ? "var(--ink)" : "var(--muted)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              backgroundColor: aiReady ? "#fff9db" : "transparent",
            }}
            title={t("設定政大 Anthropic API Key")}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                backgroundColor: aiReady ? "var(--red)" : "var(--line)",
                display: "inline-block",
              }}
            />
            {t("AI 設定")}
          </button>

          <button
            type="button"
            onClick={() => selectMenuAction(onOpenReset)}
            style={{
              border: "1px solid var(--line)",
              borderRadius: 6,
              padding: "5px 10px",
              fontSize: 13,
              fontWeight: 500,
              color: "var(--muted)",
            }}
          >
            {t("重置進度")}
          </button>
          <InstallAppButton />
        </nav>
      </div>
    </header>
  );
}

/**
 * Renders text with clickable underlined glossary terms.
 * Rules from Figma 25:748:
 * - 題目裡被考的詞不加底線（避免洩題）
 * - 同一畫面同一個詞只標第一次
 * - 一題最多 2 個
 */
export function TermHighlightText({
  text,
  terms,
  onSelectTerm,
}: {
  text: string;
  terms: GlossaryTerm[];
  onSelectTerm: (term: GlossaryTerm, anchorRect: DOMRect) => void;
}) {
  function findTerm(input: string, word: string) {
    if (/^[A-Za-z]/.test(word)) {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return input.search(new RegExp(`\\b${escaped}\\b`, "i"));
    }
    return input.indexOf(word);
  }
  const validTerms = terms.filter((term) => term.word && findTerm(text, term.word) >= 0).slice(0, 2);
  if (validTerms.length === 0) {
    return <>{text}</>;
  }

  // Split text preserving first occurrence of each valid term
  type Segment = { text: string; term?: GlossaryTerm };
  let segments: Segment[] = [{ text }];

  for (const term of validTerms) {
    let matchedOnce = false;
    const nextSegments: Segment[] = [];
    for (const seg of segments) {
      if (seg.term || matchedOnce) {
        nextSegments.push(seg);
        continue;
      }
      const idx = findTerm(seg.text, term.word);
      if (idx === -1) {
        nextSegments.push(seg);
      } else {
        matchedOnce = true;
        if (idx > 0) {
          nextSegments.push({ text: seg.text.slice(0, idx) });
        }
        nextSegments.push({ text: seg.text.slice(idx, idx + term.word.length), term });
        if (idx + term.word.length < seg.text.length) {
          nextSegments.push({ text: seg.text.slice(idx + term.word.length) });
        }
      }
    }
    segments = nextSegments;
  }

  return (
    <>
      {segments.map((seg, idx) =>
        seg.term ? (
          <span
            key={idx}
            role="button"
            tabIndex={0}
            className="v3-term"
            onClick={(e) => {
              e.stopPropagation();
              const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
              onSelectTerm(seg.term!, rect);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                onSelectTerm(seg.term!, rect);
              }
            }}
          >
            {seg.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

/**
 * 06c 名詞白話小卡 (320px width, 4px 4px 0 #1E1C19 hard shadow)
 */
export function GlossaryPopover({
  term,
  anchorRect,
  onClose,
}: {
  term: GlossaryTerm;
  anchorRect: DOMRect | null;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  let top = 200;
  let left = 200;
  if (typeof window !== "undefined" && anchorRect) {
    const cardW = 320;
    const cardH = 220;
    left = Math.min(
      Math.max(16, anchorRect.left),
      window.innerWidth - cardW - 16
    );
    if (anchorRect.top > cardH + 24) {
      top = anchorRect.top - cardH - 10;
    } else {
      top = Math.min(anchorRect.bottom + 10, window.innerHeight - cardH - 16);
    }
  }

  return (
    <div
      ref={cardRef}
      className="anim-fade"
      style={{
        position: "fixed",
        top,
        left,
        width: 320,
        zIndex: 80,
        backgroundColor: "var(--paper)",
        border: "1.5px solid var(--ink)",
        borderRadius: 6,
        boxShadow: "var(--shadow-modal)",
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <span
            style={{
              fontFamily: "var(--font-huninn)",
              fontSize: 22,
              color: "var(--ink)",
            }}
          >
            {term.word}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              color: "var(--muted)",
            }}
          >
            {term.en}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            fontSize: 14,
            color: "var(--muted)",
            padding: "2px 4px",
          }}
          aria-label={t("關閉名詞小卡")}
        >
          ✕
        </button>
      </div>

      <p
        style={{
          fontSize: 15,
          fontWeight: 500,
          color: "var(--ink)",
          lineHeight: 1.5,
        }}
      >
        {term.plain}
      </p>

      {term.example && (
        <div
          style={{
            borderLeft: "3px solid var(--yellow)",
            paddingLeft: 10,
          }}
        >
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>
            {term.example}
          </p>
        </div>
      )}

      {term.levelHint && (
        <>
          <div style={{ height: 1, backgroundColor: "var(--line)", width: "100%" }} />
          <p style={{ fontSize: 12, color: "var(--muted)" }}>{term.levelHint}</p>
        </>
      )}
    </div>
  );
}

/**
 * Interactive AI Tutor Drawer inside Expanded Explanation ("問小白 AI 助教")
 */
export function AITutorBox({
  question,
  selectedOptionIndex,
  onOpenAISettings,
}: {
  question: QuizQuestion;
  selectedOptionIndex?: number | null;
  onOpenAISettings: () => void;
}) {
  const { t, language } = useLanguage();
  const online = useOnline();
  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<AITutorReply | null>(null);
  const [missingKeyMsg, setMissingKeyMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookmarkError, setBookmarkError] = useState<string | null>(null);
  const bookmarks = useAIBookmarks();
  const savedBookmark = reply && bookmarks.find((item) => matchesAIBookmark(item, reply));

  // 快捷提問和自由輸入共用這個入口，兩者都會附上題幹、選項與題庫解析。
  async function askAI(promptText: string) {
    const prompt = promptText.trim();
    setLoading(true);
    setErrorMsg(null);
    setMissingKeyMsg(null);
    setBookmarkError(null);
    try {
      const cfg = loadLocalAIConfig();
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "explain",
          language,
          apiKey: cfg.apiKey || undefined,
          baseUrl: cfg.baseUrl || undefined,
          model: cfg.model || undefined,
          stem: question.stem,
          options: question.options,
          answer: question.answer,
          selectedOptionIndex,
          explainFull: question.explain_full,
          userQuestion: prompt,
        }),
      });
      const data = await res.json();
      if (data.missingKey) {
        setMissingKeyMsg(data.message);
      } else if (!data.ok || typeof data.reply !== "string" || !data.reply.trim()) {
        setErrorMsg(data.message || t("呼叫 AI 失敗"));
      } else {
        setReply({
          questionId: question.id,
          questionStem: question.stem,
          prompt,
          answer: data.reply,
        });
      }
    } catch {
      setErrorMsg(t("網路連線異常，請稍後再試。"));
    } finally {
      setLoading(false);
    }
  }

  function toggleBookmark() {
    if (!reply) return;
    try {
      if (savedBookmark) removeAIBookmark(savedBookmark.id);
      else saveAIBookmark(reply);
      setBookmarkError(null);
    } catch {
      setBookmarkError(t("無法更新書籤，請確認瀏覽器允許儲存資料後再試。"));
    }
  }

  return (
    <div
      style={{
        marginTop: 10,
        paddingTop: 10,
        borderTop: "1px solid var(--line)",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            fontWeight: 700,
            color: "var(--muted)",
          }}
        >
          {t("AI 助教小白")}
        </span>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={loading || !online}
            onClick={() => askAI(t("請用大學生日常生活的例子再解釋一次這題！"))}
            className="v3-btn v3-btn--secondary v3-btn--small"
            style={{ padding: "4px 10px", minHeight: 28, fontSize: 12 }}
          >
            {t("舉個生活例子")}
          </button>
          <button
            type="button"
            disabled={loading || !online}
            onClick={() => askAI(t("為什麼其他三個選項不對？幫我逐一釐清！"))}
            className="v3-btn v3-btn--secondary v3-btn--small"
            style={{ padding: "4px 10px", minHeight: 28, fontSize: 12 }}
          >
            {t("為什麼其他選項錯？")}
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!customPrompt.trim() || loading) return;
          askAI(customPrompt);
        }}
        style={{ display: "flex", gap: 8 }}
      >
        <input
          type="text"
          aria-label={t("向小白提問")}
          disabled={!online}
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder={t("還有哪裡不懂？直接問小白（例如：那公司倒閉怎麼辦？）")}
          style={{
            flex: 1,
            minWidth: 0,
            backgroundColor: "var(--white)",
            border: "1.5px solid var(--ink)",
            borderRadius: 6,
            padding: "6px 12px",
            fontSize: 13,
          }}
        />
        <button
          type="submit"
          disabled={!online || loading || !customPrompt.trim()}
          className="v3-btn v3-btn--primary v3-btn--small"
          style={{ minHeight: 34 }}
        >
          {loading ? t("思考中…") : t("發問")}
        </button>
      </form>

      {missingKeyMsg && (
        <div
          style={{
            backgroundColor: "var(--paper)",
            border: "1px dashed var(--muted)",
            borderRadius: 6,
            padding: "8px 12px",
            fontSize: 13,
            color: "var(--ink)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <span>{missingKeyMsg}</span>
          <button
            type="button"
            onClick={onOpenAISettings}
            className="v3-btn v3-btn--secondary v3-btn--small"
            style={{ padding: "4px 10px", minHeight: 28, fontSize: 12 }}
          >
            {t("貼上 Key")}
          </button>
        </div>
      )}

      {errorMsg && (
        <p style={{ fontSize: 13, color: "var(--red)", fontWeight: 500 }}>
          {errorMsg}
        </p>
      )}

      {reply && (
        <div
          style={{
            backgroundColor: "var(--paper)",
            border: "1.5px solid var(--ink)",
            borderRadius: 6,
            padding: "10px 14px",
            fontSize: 14,
            lineHeight: 1.6,
            color: "var(--ink)",
          }}
        >
          <p className="ai-reply-text">{reply.answer}</p>
          <div className="ai-reply-actions">
            <button
              type="button"
              className="v3-btn v3-btn--secondary v3-btn--small bookmark-toggle"
              aria-pressed={Boolean(savedBookmark)}
              onClick={toggleBookmark}
            >
              {savedBookmark ? t("✓ 已加入書籤") : t("加入書籤")}
            </button>
          </div>
          {bookmarkError && <p className="bookmark-error" role="alert">{bookmarkError}</p>}
        </div>
      )}
    </div>
  );
}

/**
 * AI API Configuration Modal (pre-filled with https://www.myai168.com/nccu/api/anthropic)
 */
export function AISettingsModal({
  envConfigured,
  onClose,
  onSaved,
}: {
  envConfigured: boolean;
  onClose: () => void;
  onSaved: (cfg: LocalAIConfig) => void;
}) {
  const { t, language } = useLanguage();
  const online = useOnline();
  const [cfg, setCfg] = useState<LocalAIConfig>(() => loadLocalAIConfig());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "ping",
          language,
          apiKey: cfg.apiKey || undefined,
          baseUrl: cfg.baseUrl || DEFAULT_AI_BASE_URL,
          model: cfg.model || DEFAULT_AI_MODEL,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setTestResult({
          ok: true,
          text: t("連線成功（{0}）：{1}", data.modelUsed, data.reply),
        });
      } else {
        setTestResult({
          ok: false,
          text: data.message || t("連線測試失敗"),
        });
      }
    } catch {
      setTestResult({ ok: false, text: t("無法呼叫後端 /api/ai") });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(30, 28, 25, 0.25)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={onClose}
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
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h3
            style={{
              fontFamily: "var(--font-huninn)",
              fontSize: 24,
              fontWeight: 400,
              color: "var(--ink)",
            }}
          >
            {t("AI 接口設定（Anthropic）")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: 16,
              color: "var(--muted)",
            }}
          >
            ✕
          </button>
        </div>

        <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.55 }}>
          {t("預設已指向學校提供的 Anthropic 端口。你之後拿到 API Key 時，可以直接貼在下方（儲存在你的瀏覽器），或寫進專案的")}{" "}
          <code style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
            .env.local
          </code>
          。
          {envConfigured && (
            <strong style={{ color: "var(--red)", display: "block", marginTop: 4 }}>
              {t("✓ 伺服器端 .env.local 已偵測到 ANTHROPIC_API_KEY")}
            </strong>
          )}
        </p>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>
            API Endpoint（ANTHROPIC_BASE_URL）
          </span>
          <input
            type="text"
            value={cfg.baseUrl}
            onChange={(e) => setCfg({ ...cfg, baseUrl: e.target.value })}
            placeholder={DEFAULT_AI_BASE_URL}
            style={{
              backgroundColor: "var(--white)",
              border: "1.5px solid var(--ink)",
              borderRadius: 6,
              padding: "8px 12px",
              fontFamily: "var(--font-mono)",
              fontSize: 13,
            }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>
            {t("API Key（拿到後貼這裡，留空則使用 .env.local）")}
          </span>
          <input
            type="password"
            value={cfg.apiKey}
            onChange={(e) => setCfg({ ...cfg, apiKey: e.target.value })}
            placeholder={envConfigured ? t("已由 .env.local 提供（可留空）") : t("sk-ant-... 或學校核發的 Key")}
            style={{
              backgroundColor: "var(--white)",
              border: "1.5px solid var(--ink)",
              borderRadius: 6,
              padding: "8px 12px",
              fontFamily: "var(--font-mono)",
              fontSize: 13,
            }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>
            {t("模型名稱（Model，若不確定維持預設即可，系統會自動嘗試相容模型）")}
          </span>
          <input
            type="text"
            value={cfg.model}
            onChange={(e) => setCfg({ ...cfg, model: e.target.value })}
            placeholder={DEFAULT_AI_MODEL}
            style={{
              backgroundColor: "var(--white)",
              border: "1.5px solid var(--ink)",
              borderRadius: 6,
              padding: "8px 12px",
              fontFamily: "var(--font-mono)",
              fontSize: 13,
            }}
          />
        </label>

        {testResult && (
          <div
            style={{
              padding: "8px 12px",
              borderRadius: 6,
              fontSize: 13,
              backgroundColor: testResult.ok ? "var(--red-light)" : "var(--slate-light)",
              border: testResult.ok
                ? "1.5px solid var(--red)"
                : "1.5px dashed var(--slate)",
              color: testResult.ok ? "var(--red-dark)" : "var(--ink)",
            }}
          >
            {testResult.text}
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            marginTop: 4,
          }}
        >
          <button
            type="button"
            disabled={testing || !online}
            onClick={handleTest}
            className="v3-btn v3-btn--secondary v3-btn--small"
          >
            {testing ? t("測試中…") : t("測試連線")}
          </button>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              className="v3-btn v3-btn--secondary v3-btn--small"
            >
              {t("取消")}
            </button>
            <button
              type="button"
              onClick={() => {
                const normalized: LocalAIConfig = {
                  apiKey: cfg.apiKey.trim(),
                  baseUrl: cfg.baseUrl.trim() || DEFAULT_AI_BASE_URL,
                  model: cfg.model.trim() || DEFAULT_AI_MODEL,
                };
                saveLocalAIConfig(normalized);
                onSaved(normalized);
                onClose();
              }}
              className="v3-btn v3-btn--primary v3-btn--small"
            >
              {t("儲存設定")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
