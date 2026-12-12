"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type InstallPrompt = Event & {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

// 開發環境停用安裝與 Service Worker，避免測試時讀到先前快取的程式碼。
const PWA_ENABLED = process.env.NODE_ENV === "production";
const standalone = "(display-mode: standalone)";

// Capture the event even if the app has not hydrated enough to render its header.
let pendingPrompt: InstallPrompt | null = null;
const installListeners = new Set<() => void>();

function updateInstallPrompt(prompt: InstallPrompt | null) {
  pendingPrompt = prompt;
  installListeners.forEach((listener) => listener());
}

if (PWA_ENABLED && typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    updateInstallPrompt(event as InstallPrompt);
  });
  window.addEventListener("appinstalled", () => updateInstallPrompt(null));
}

function subscribeToInstall(listener: () => void) {
  installListeners.add(listener);
  return () => installListeners.delete(listener);
}

function subscribeToNetwork(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

export function useOnline() {
  return useSyncExternalStore(subscribeToNetwork, () => navigator.onLine, () => true);
}

export function PwaStatus() {
  const { t } = useLanguage();
  const online = useOnline();

  useEffect(() => {
    if (PWA_ENABLED && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
        console.warn(t("白股精離線快取註冊失敗"), error);
      });
    }
  }, []);

  return (
    <p className="offline-status" role="status">
      {online ? "" : t("目前離線，仍可使用內建關卡和錯題紀錄。AI 助教與即時出題需要連線。")}
    </p>
  );
}

export function InstallAppButton() {
  const { t } = useLanguage();
  const prompt = useSyncExternalStore(subscribeToInstall, () => pendingPrompt, () => null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [showIOSHelp, setShowIOSHelp] = useState(false);

  useEffect(() => {
    if (!PWA_ENABLED || !window.isSecureContext) return;
    // iOS 使用 Safari 的「加入主畫面」流程，網頁內只提供操作說明。
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isInstalled = window.matchMedia(standalone).matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone;
    setShowIOSHelp(isIOS && !isInstalled);
  }, []);

  if (!prompt && !showIOSHelp) return null;

  async function install() {
    if (!prompt) {
      dialog.current?.showModal();
      return;
    }
    updateInstallPrompt(null);
    try {
      await prompt.prompt();
    } catch (error) {
      console.warn(t("白股精安裝提示無法開啟"), error);
    }
  }

  return (
    <>
      <button type="button" className="install-app" onClick={install}>{t("安裝白股精")}</button>
      {showIOSHelp && (
        <dialog ref={dialog} className="install-help" aria-labelledby="install-title">
          <h2 id="install-title">{t("安裝白股精")}</h2>
          <p>{t("在 Safari 點「分享」，再選「加入主畫面」，就能從主畫面開啟白股精。")}</p>
          <form method="dialog">
            <button type="submit" className="v3-btn v3-btn--secondary v3-btn--small">{t("關閉")}</button>
          </form>
        </dialog>
      )}
    </>
  );
}
