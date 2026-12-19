import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useQuery } from '@/shared/hooks/useQuery';

describe('useQuery', () => {
    it('drops a slow response that a newer request has replaced', async () => {
        const resolve: Record<string, (value: string) => void> = {};
        const signals: Record<string, AbortSignal> = {};
        const { result, rerender } = renderHook(({ key }) => useQuery(key, (signal) => {
            signals[key] = signal;
            return new Promise<string>((done) => { resolve[key] = done; });
        }), { initialProps: { key: 'first' } });

        rerender({ key: 'second' });
        expect(signals.first.aborted).toBe(true);
        await act(async () => { resolve.second('second data'); });
        await act(async () => { resolve.first('first data'); });
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.data).toBe('second data');
    });
});
