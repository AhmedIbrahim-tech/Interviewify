import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Router } from '@/lib/api/router';
import type { ApiResponse } from '@/shared/types/api';

// Store is injected by Providers to avoid circular dependency: store → authSlice → authService → api → store
type StoreInstance = {
    getState: () => { auth: { token: string | null; refreshToken: string | null } };
    dispatch: (action: unknown) => unknown;
};
let _store: StoreInstance | null = null;

export function setStore(store: StoreInstance) {
    _store = store;
}

function getStore(): StoreInstance | null {
    return _store;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://localhost:7267/api';
const SERVER_URL = API_URL.replace(/\/api$/, '');

export const getFileUrl = (path: string | null | undefined) => {
    if (!path) return '';
    if (path.startsWith('data:') || path.startsWith('http')) return path;
    return `${SERVER_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 20_000,
    // The API reads repeated keys (ids=1&ids=2), not ids[]=1.
    paramsSerializer: { indexes: null },
});

// ── Request Interceptor ─────────────────────────────────────────────
// Read JWT from Redux auth state (rehydrated by redux-persist). Attach Authorization: Bearer <token>.
api.interceptors.request.use(
    (config) => {
        const store = getStore();
        const token = store?.getState().auth.token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Response Interceptor (Token Refresh) ────────────────────────────
// On 401: exchange the refresh token once, shared by every request that failed meanwhile, then retry.
// Uses dynamic import for auth actions to avoid circular dependency (api → authSlice → authService → api).

/** The dashboard guard then sends the reader to sign in, where the expiry is explained. */
async function endSession() {
    const { sessionExpired } = await import('@/store/slices/auth.slice');
    getStore()?.dispatch(sessionExpired());
}

async function renewTokens(): Promise<string> {
    const store = getStore();
    const refreshToken = store?.getState().auth.refreshToken;
    if (!store || !refreshToken) throw new Error('No refresh token');

    const { data: result } = await axios.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(
        `${api.defaults.baseURL}${Router.Auth.Refresh}`,
        { refreshToken },
        { timeout: 20_000 },
    );
    const { tokenRefreshed } = await import('@/store/slices/auth.slice');
    store.dispatch(tokenRefreshed({ token: result.data.accessToken, refreshToken: result.data.refreshToken }));
    return result.data.accessToken;
}

let renewal: Promise<string> | null = null;

/** A refused refresh ends the session; a network failure or a server fault does not. */
const refused = (error: unknown) =>
    !axios.isAxiosError(error) || (error.response !== undefined && error.response.status < 500);

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const request = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

        // Sign-in and refresh answer 401/403 for their own reasons: never refresh on those.
        if (!request || error.response?.status !== 401 || request._retry || request.url?.includes(Router.Auth.Prefix)) {
            return Promise.reject(error);
        }
        request._retry = true;

        renewal ??= renewTokens()
            .catch(async (failure: unknown) => {
                if (refused(failure)) await endSession();
                throw failure;
            })
            .finally(() => { renewal = null; });

        const token = await renewal;
        request.headers.Authorization = `Bearer ${token}`;
        return api(request);
    }
);

export default api;
