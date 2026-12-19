"use client";

import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { toApiError, type ApiError } from '@/lib/api/errors';

interface State<T> {
    request: string;
    data?: T;
    error?: ApiError;
}

export function useQuery<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>, fallback?: string) {
    const [attempt, setAttempt] = useState(0);
    const request = key === null ? null : `${attempt}:${key}`;
    const [state, setState] = useState<State<T>>({ request: '' });
    const run = useEffectEvent(load);
    const fail = useEffectEvent((error: unknown) => toApiError(error, fallback));

    useEffect(() => {
        if (request === null) return;
        const controller = new AbortController();
        run(controller.signal).then(
            (data) => { if (!controller.signal.aborted) setState({ request, data }); },
            (error: unknown) => {
                if (!controller.signal.aborted) {
                    const apiError = fail(error);
                    setState((old) => ({ request, data: old.data, error: apiError }));
                }
            },
        );
        return () => controller.abort();
    }, [request]);

    const reload = useCallback(() => setAttempt((n) => n + 1), []);
    const loading = request !== null && state.request !== request;
    return { data: state.data, error: loading ? undefined : state.error, loading, reload };
}
