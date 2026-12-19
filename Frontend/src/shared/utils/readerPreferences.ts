"use client";

import { useSyncExternalStore } from "react";

const ANSWER_VISIBLE_KEY = "interviewify.reader.answerVisible.v1";
const SIDEBAR_COLLAPSED_KEY = "interviewify.reader.sidebarCollapsed.v1";

function createBooleanPreference(storageKey: string, defaultValue: boolean) {
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; value: boolean } = { raw: null, value: defaultValue };

  const parse = (raw: string | null): boolean => {
    if (raw === "true") return true;
    if (raw === "false") return false;
    return defaultValue;
  };

  const read = (): boolean => {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(storageKey);
    } catch {
      return cache.value;
    }
    if (raw !== cache.raw) {
      cache = { raw, value: parse(raw) };
    }
    return cache.value;
  };

  const write = (next: boolean) => {
    const raw = String(next);
    cache = { raw, value: next };
    try {
      window.localStorage.setItem(storageKey, raw);
    } catch {
      // Storage may be blocked in private browsing; keep in-memory state for this session.
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === storageKey) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  const usePreference = () => useSyncExternalStore(subscribe, read, () => defaultValue);
  const toggle = () => write(!read());

  return { usePreference, toggle, set: write, read };
}

export const answerVisibilityPref = createBooleanPreference(ANSWER_VISIBLE_KEY, false);
export const sidebarCollapsedPref = createBooleanPreference(SIDEBAR_COLLAPSED_KEY, false);
