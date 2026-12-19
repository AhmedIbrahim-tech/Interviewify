"use client";

import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { patchQuery, readSearch, type QueryPatch } from '@/shared/utils/listQuery';

const DEBOUNCE_MS = 300;

/** The page's query string, and the one way to change it. */
export function useUrlQuery() {
    const params = useSearchParams();
    const setQuery = useCallback((patch: QueryPatch, mode: 'push' | 'replace' = 'push') => {
        const { pathname, search } = window.location;
        const next = patchQuery(search, patch);
        if (next === search) return;
        window.history[mode === 'push' ? 'pushState' : 'replaceState'](null, '', pathname + next);
    }, []);
    return { params, setQuery };
}

/**
 * A search box over `?q=`: typing is local, and reaches the URL after a pause.
 * A URL changed from outside (back, a link, reset) replaces what is in the box.
 */
export function useSearchBox() {
    const { params, setQuery } = useUrlQuery();
    const url = readSearch(params);
    const [state, setState] = useState({ url, draft: url, sent: url });
    if (state.url !== url) {
        setState({ url, sent: url, draft: url === state.sent ? state.draft : url });
    }

    const commit = useEffectEvent((value: string) => {
        setState((s) => ({ ...s, sent: value }));
        setQuery({ q: value }, 'replace');
    });
    const pending = state.draft.trim();
    useEffect(() => {
        if (pending === url) return;
        const timer = window.setTimeout(() => commit(pending), DEBOUNCE_MS);
        return () => window.clearTimeout(timer);
    }, [pending, url]);

    const setDraft = useCallback((draft: string) => setState((s) => ({ ...s, draft })), []);
    return { draft: state.draft, setDraft, search: url };
}

/** After a delete or a narrower filter the URL can point past the last page; step back to it. */
export function usePageInRange(page: number, totalPages: number | undefined, loading: boolean) {
    const { setQuery } = useUrlQuery();
    useEffect(() => {
        if (!loading && totalPages !== undefined && totalPages > 0 && page > totalPages) setQuery({ page: totalPages }, 'replace');
    }, [page, totalPages, loading, setQuery]);
}
