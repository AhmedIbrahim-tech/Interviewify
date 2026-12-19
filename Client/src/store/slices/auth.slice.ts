import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authService, LoginRequest } from '@/shared/services/auth.service';
import type { RootState } from '@/store';
import { ApiError, unwrap } from '@/lib/api/errors';
import { errors } from '@/i18n/ar/common';

// ── Types ───────────────────────────────────────────────────────────
export interface AuthUser {
    id?: number;
    name: string;
    email?: string;
    role: string;
    profilePicture?: string;
}

interface AuthState {
    user: AuthUser | null;
    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    /** Set when the refresh token was refused, until the next sign-in attempt. */
    sessionExpired: boolean;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    sessionExpired: false,
    loading: false,
    error: null,
};

// ── Async Thunks ────────────────────────────────────────────────────

export interface LoginFailure {
    message: string;
    fieldErrors: Record<string, string>;
}

export const loginUser = createAsyncThunk<
    { user: AuthUser; token: string; refreshToken: string },
    LoginRequest,
    { rejectValue: LoginFailure }
>(
    'auth/loginUser',
    async (credentials, { rejectWithValue }) => {
        try {
            const { accessToken, refreshToken, userName, role, email, profilePicture, id } =
                await unwrap(authService.login(credentials), errors.login);
            return {
                user: { id, name: userName, role, email, profilePicture },
                token: accessToken,
                refreshToken,
            };
        } catch (error) {
            const { message, fieldErrors } = error instanceof ApiError ? error : new ApiError(errors.login);
            return rejectWithValue({ message, fieldErrors });
        }
    }
);

export const logoutUser = createAsyncThunk<void, void, { state: RootState }>(
    'auth/logoutUser',
    async (_, { getState, dispatch }) => {
        const { refreshToken } = getState().auth;
        try {
            if (refreshToken) {
                await authService.logout(refreshToken);
            }
        } catch {
            // Silently fail — still log out client-side
        }
        dispatch(logout());
    }
);

// ── Slice ───────────────────────────────────────────────────────────

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        tokenRefreshed: (state, action: PayloadAction<{ token: string; refreshToken: string }>) => {
            state.token = action.payload.token;
            state.refreshToken = action.payload.refreshToken;
        },
        userUpdated: (state, action: PayloadAction<AuthUser>) => {
            state.user = action.payload;
        },
        sessionExpired: () => ({ ...initialState, sessionExpired: true }),
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.refreshToken = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // loginUser
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.sessionExpired = false;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.refreshToken = action.payload.refreshToken;
                state.isAuthenticated = true;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || errors.login;
            })
            // logoutUser
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.token = null;
                state.refreshToken = null;
                state.isAuthenticated = false;
                state.loading = false;
                state.error = null;
            });
    },
});

export const { tokenRefreshed, sessionExpired, logout, userUpdated } = authSlice.actions;
export default authSlice.reducer;
