import axios, { AxiosError, type AxiosAdapter } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api, { setStore } from '@/lib/api/api';
import { store } from '@/store';
import { tokenRefreshed } from '@/store/slices/auth.slice';

/** 401 until the request carries the new token. */
const adapter: AxiosAdapter = async (config) => {
    const response = { data: {}, status: 200, statusText: '', headers: {}, config };
    if (config.headers.Authorization === 'Bearer new') return response;
    throw new AxiosError('401', 'ERR_BAD_REQUEST', config, undefined, { ...response, status: 401 });
};
const refreshRefused = (status: number) => new AxiosError('x', 'ERR', undefined, undefined,
    { status, data: {}, statusText: '', headers: {}, config: {} as never });

describe('token refresh', () => {
    beforeEach(() => {
        api.defaults.adapter = adapter;
        setStore(store);
        store.dispatch(tokenRefreshed({ token: 'old', refreshToken: 'r1' }));
    });

    it('refreshes once for concurrent 401s and retries them', async () => {
        const post = vi.spyOn(axios, 'post').mockResolvedValue({ data: { isSuccess: true, data: { accessToken: 'new', refreshToken: 'r2' } } });
        await Promise.all([api.get('/a'), api.get('/b')]);
        expect(post).toHaveBeenCalledTimes(1);
        expect(store.getState().auth.refreshToken).toBe('r2');
    });

    it('ends the session when the refresh is refused', async () => {
        vi.spyOn(axios, 'post').mockRejectedValue(refreshRefused(401));
        await expect(api.get('/a')).rejects.toBeDefined();
        expect(store.getState().auth).toMatchObject({ token: null, sessionExpired: true });
    });

    it('keeps the session when the refresh fails on the server', async () => {
        vi.spyOn(axios, 'post').mockRejectedValue(refreshRefused(503));
        await expect(api.get('/a')).rejects.toBeDefined();
        expect(store.getState().auth.token).toBe('old');
    });

    it('does not refresh when signing in fails', async () => {
        const post = vi.spyOn(axios, 'post');
        await expect(api.post('/auth/login', {})).rejects.toMatchObject({ response: { status: 401 } });
        expect(post).not.toHaveBeenCalled();
    });
});
