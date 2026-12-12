"use client";

import { useMemo, useSyncExternalStore } from "react";

export interface AITutorReply {
  questionId: string;
  questionStem: string;
  prompt: string;
  answer: string;
}

export interface AIBookmark extends AITutorReply {
  id: string;
  savedAt: string;
}

const STORAGE_KEY = "baigujing_ai_bookmarks";
const CHANGE_EVENT = "baigujing:ai-bookmarks";
const EMPTY_SNAPSHOT = "[]";

function readSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function readBookmarks(snapshot: string): AIBookmark[] {
  try {
    const items: unknown = JSON.parse(snapshot);
    if (!Array.isArray(items)) return [];
    return items.filter((item): item is AIBookmark =>
      item && typeof item.id === "string" && typeof item.questionId === "string" &&
      typeof item.questionStem === "string" && typeof item.prompt === "string" &&
      typeof item.answer === "string" && typeof item.savedAt === "string" &&
      Number.isFinite(Date.parse(item.savedAt))
    );
  } catch {
    return [];
  }
}

// storage 通知其他分頁的變更。自訂事件則讓寫入資料的同一分頁也更新。
function subscribe(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) listener();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

function writeBookmarks(items: AIBookmark[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useAIBookmarks() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => EMPTY_SNAPSHOT);
  return useMemo(() => readBookmarks(snapshot), [snapshot]);
}

// 同一題、同一問法可能得到不同回覆，因此判斷是否已收藏時也會比對回答。
export function matchesAIBookmark(bookmark: AIBookmark, reply: AITutorReply) {
  return bookmark.questionId === reply.questionId && bookmark.prompt === reply.prompt &&
    bookmark.answer === reply.answer;
}

export function saveAIBookmark(reply: AITutorReply) {
  const items = readBookmarks(readSnapshot());
  if (items.some((item) => matchesAIBookmark(item, reply))) return;

  const id = globalThis.crypto.randomUUID?.() ??
    globalThis.crypto.getRandomValues(new Uint32Array(4)).join("-");
  writeBookmarks([{ ...reply, id, savedAt: new Date().toISOString() }, ...items]);
}

export function removeAIBookmark(id: string) {
  const items = readBookmarks(readSnapshot());
  writeBookmarks(items.filter((item) => item.id !== id));
}
