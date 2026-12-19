"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import type { ViewMode } from "@/shared/components/DataGrid";

export interface UseViewModeOptions {
  storageKey: string;
  defaultView?: ViewMode;
  paramName?: string;
}

function parseViewMode(raw: string | null | undefined): ViewMode | undefined {
  if (raw === "grid" || raw === "table") return raw;
  return undefined;
}

function readStoredView(storageKey: string): ViewMode | undefined {
  try {
    return parseViewMode(window.localStorage.getItem(storageKey));
  } catch {
    return undefined;
  }
}

function writeStoredView(storageKey: string, mode: ViewMode) {
  try {
    window.localStorage.setItem(storageKey, mode);
  } catch {
    // Storage may be blocked in private browsing; URL and in-memory state still work.
  }
}

const listeners = new Set<() => void>();
const notifyListeners = () => listeners.forEach((fn) => fn());

/**
 * Persists Grid/Table view mode with the URL query parameter as the primary source of truth
 * and localStorage as fallback, preserving all other query parameters and browser history.
 */
export function useViewMode({
  storageKey,
  defaultView = "table",
  paramName = "view",
}: UseViewModeOptions): readonly [ViewMode, (next: ViewMode) => void] {
  const params = useSearchParams();
  const urlView = parseViewMode(params.get(paramName));

  const subscribe = useCallback(
    (listener: () => void) => {
      listeners.add(listener);
      const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === storageKey) listener();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    [storageKey],
  );

  const storedView = useSyncExternalStore(
    subscribe,
    () => readStoredView(storageKey),
    () => undefined,
  );

  const viewMode: ViewMode = urlView ?? storedView ?? defaultView;

  // Keep localStorage aligned with explicit URL view changes (e.g. Back/Forward or shared links).
  useEffect(() => {
    if (urlView && urlView !== readStoredView(storageKey)) {
      writeStoredView(storageKey, urlView);
      notifyListeners();
    }
  }, [urlView, storageKey]);

  // If URL has no valid view param but localStorage has a saved mode, reflect it in URL without losing other params.
  useEffect(() => {
    if (urlView || !storedView) return;
    const nextParams = new URLSearchParams(window.location.search);
    if (parseViewMode(nextParams.get(paramName)) === storedView) return;
    nextParams.set(paramName, storedView);
    const qs = nextParams.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [urlView, storedView, paramName]);

  const setViewMode = useCallback(
    (next: ViewMode) => {
      const valid = parseViewMode(next) ?? defaultView;
      writeStoredView(storageKey, valid);
      notifyListeners();

      const nextParams = new URLSearchParams(window.location.search);
      if (nextParams.get(paramName) !== valid) {
        nextParams.set(paramName, valid);
        const qs = nextParams.toString();
        window.history.pushState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
      }
    },
    [storageKey, defaultView, paramName],
  );

  return [viewMode, setViewMode] as const;
}
