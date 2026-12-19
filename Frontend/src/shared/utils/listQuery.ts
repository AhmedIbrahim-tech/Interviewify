/** List state lives in the URL, so it survives refresh, back/forward and sharing. These build and read it. */

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZES = [10, 25, 50];
export const MAX_SEARCH_LENGTH = 200;

export type QueryPatch = Record<string, string | number | null | undefined>;

/** Applies a change to a query string. Anything but a page change goes back to page 1. */
export function patchQuery(search: string, patch: QueryPatch): string {
    const params = new URLSearchParams(search);
    if (!('page' in patch)) params.delete('page');
    for (const [key, value] of Object.entries(patch)) {
        const text = value === null || value === undefined ? '' : String(value).trim();
        if (!text || (key === 'page' && text === '1')) params.delete(key);
        else params.set(key, text);
    }
    const query = params.toString();
    return query ? `?${query}` : '';
}

type Params = Pick<URLSearchParams, 'get'>;

/** Readers below ignore anything invalid: a hand-edited URL must not turn into a 400. */
export function readInt(params: Params, key: string, min = 1, max = 2_147_483_647): number | undefined {
    const raw = params.get(key) ?? '';
    if (!/^\d+$/.test(raw)) return undefined;
    const value = Number(raw);
    return value >= min && value <= max ? value : undefined;
}

export function readOption<T extends string>(params: Params, key: string, options: readonly T[]): T | undefined {
    return options.find((option) => option === params.get(key));
}

export const readSearch = (params: Params) => (params.get('q') ?? '').trim().slice(0, MAX_SEARCH_LENGTH);
export const readPage = (params: Params) => readInt(params, 'page') ?? 1;
export const readPageSize = (params: Params, fallback = 10) => {
    const size = readInt(params, 'size');
    return size && PAGE_SIZES.includes(size) ? size : fallback;
};

export type SortDirection = 'asc' | 'desc';

export function readSort<T extends string>(params: Params, fields: readonly T[], fallback: T, fallbackDirection: SortDirection) {
    const sortBy = readOption(params, 'sort', fields) ?? fallback;
    const direction: SortDirection = readOption(params, 'dir', ['asc', 'desc']) ?? fallbackDirection;
    return { sortBy, direction, sortDescending: direction === 'desc' };
}

/** The public question bank's filters. `level` is the API's enum number, 0 (Fresh) to 4 (Expert). */
export function bankQuery(params: Params) {
    const categoryId = readInt(params, 'categoryId');
    return {
        search: readSearch(params) || undefined,
        categoryId,
        subCategoryId: categoryId ? readInt(params, 'subCategoryId') : undefined,
        level: readInt(params, 'level', 0, 4),
        page: readPage(params),
        pageSize: DEFAULT_PAGE_SIZE,
        // Explicit: an admin's token would otherwise bring drafts into the public bank.
        isActive: true,
        publicOnly: true,
        sortBy: 'ReadingOrder' as const,
        sortDescending: false,
    };
}
