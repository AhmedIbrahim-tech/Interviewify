import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSearchBox } from '@/shared/hooks/useUrlQuery';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

describe('search box', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        window.history.replaceState(null, '', '/questions?page=3');
    });
    afterEach(() => vi.useRealTimers());

    it('writes to the URL once typing pauses, back on page 1, and follows outside changes', () => {
        const { result, rerender } = renderHook(() => useSearchBox());
        act(() => result.current.setDraft('li'));
        act(() => { vi.advanceTimersByTime(200); });
        act(() => result.current.setDraft('linq'));
        act(() => { vi.advanceTimersByTime(299); });
        expect(window.location.search).toBe('?page=3');
        act(() => { vi.advanceTimersByTime(1); });
        rerender();
        expect(window.location.search).toBe('?q=linq');

        // Back button: the box shows what the URL says and does not write the old text again.
        window.history.replaceState(null, '', '/questions');
        rerender();
        expect(result.current.draft).toBe('');
        act(() => { vi.advanceTimersByTime(1000); });
        expect(window.location.search).toBe('');
    });
});
