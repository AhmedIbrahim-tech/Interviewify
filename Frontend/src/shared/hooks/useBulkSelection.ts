'use client';

import { useCallback, useState } from 'react';

export type PageSelection = 'none' | 'some' | 'all';

/**
 * The selected rows of a server-paged list, kept by id so they survive paging and view changes.
 * `meta` is whatever an action needs to know about a row that is no longer on screen.
 * A new `resetKey` (the list's search and filters) empties the selection.
 */
export function useBulkSelection<M>(resetKey: string) {
    const [state, setState] = useState(() => ({ key: resetKey, items: new Map<number, M>() }));
    if (state.key !== resetKey) setState({ key: resetKey, items: new Map() });

    const change = useCallback((apply: (items: Map<number, M>) => void, forKey?: string) => {
        setState((current) => {
            // A slow "select all" must not land on a list whose filters have since changed.
            if (forKey !== undefined && forKey !== current.key) return current;
            const items = new Map(current.items);
            apply(items);
            return { ...current, items };
        });
    }, []);

    const selected = state.items;

    return {
        selected,
        count: selected.size,
        isSelected: (id: number) => selected.has(id),
        toggle: (id: number, meta: M) => change((items) => { if (!items.delete(id)) items.set(id, meta); }),
        select: (entries: [number, M][]) => change((items) => entries.forEach(([id, meta]) => items.set(id, meta))),
        deselect: (ids: number[]) => change((items) => ids.forEach((id) => items.delete(id))),
        replace: (entries: [number, M][], forKey: string) => change((items) => {
            items.clear();
            entries.forEach(([id, meta]) => items.set(id, meta));
        }, forKey),
        clear: () => change((items) => items.clear()),
        pageState: (ids: number[]): PageSelection => {
            const hits = ids.filter((id) => selected.has(id)).length;
            if (hits === 0) return 'none';
            return hits === ids.length ? 'all' : 'some';
        },
    };
}
