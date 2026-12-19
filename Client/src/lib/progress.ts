"use client";

import { useSyncExternalStore } from "react";

/** How the reader rated a question. Kept in this browser only; there are no accounts for readers. */
export type Rating = "known" | "unsure" | "missed";
export interface Progress {
  ratings: Record<string, Rating>;
  lastQuestionId?: string;
}

const KEY = "interviewify.progress.v1";
const EMPTY: Progress = { ratings: {} };
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Progress } = { raw: null, value: EMPTY };

export function parseProgress(raw: string | null): Progress {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return EMPTY;
    const { ratings, lastQuestionId } = data as Partial<Progress>;
    return {
      ratings: Object.fromEntries(
        Object.entries(ratings ?? {}).filter(([, r]) => r === "known" || r === "unsure" || r === "missed"),
      ),
      lastQuestionId: typeof lastQuestionId === "string" ? lastQuestionId : undefined,
    };
  } catch {
    return EMPTY;
  }
}

export function readProgress(): Progress {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Storage can be blocked (private mode); progress then lasts only for this visit.
    return cache.value;
  }
  if (raw !== cache.raw) cache = { raw, value: parseProgress(raw) };
  return cache.value;
}

function write(next: Progress) {
  const raw = JSON.stringify(next);
  cache = { raw, value: next };
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // See readProgress().
  }
  listeners.forEach((listener) => listener());
}

export function rateQuestion(id: number | string, rating: Rating | null) {
  const current = readProgress();
  const ratings = { ...current.ratings };
  if (rating) ratings[String(id)] = rating;
  else delete ratings[String(id)];
  write({ ...current, ratings });
}

export function rememberQuestion(id: number | string) {
  const current = readProgress();
  if (current.lastQuestionId !== String(id)) write({ ...current, lastQuestionId: String(id) });
}

export const needsReview = (rating: Rating | undefined) => rating === "unsure" || rating === "missed";

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useProgress = () => useSyncExternalStore(subscribe, readProgress, () => EMPTY);
