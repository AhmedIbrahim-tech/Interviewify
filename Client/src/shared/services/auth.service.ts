import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { ApiResponse } from '@/shared/types/api';

export interface LoginRequest {
    email: string;
    password: string;
}

// Matches the backend AuthResponseDto exactly
export interface AuthResponseData {
    accessToken: string;
    refreshToken: string;
    accessTokenExpiration: string;
    userName: string;
    role: string;
    email: string;
    profilePicture?: string;
    id: number;
}

export const authService = {
    login: async (data: LoginRequest): Promise<ApiResponse<AuthResponseData>> => {
        // Backend: api/auth/login
        const response = await api.post<ApiResponse<AuthResponseData>>(Router.Auth.Login, data);
        return response.data;
    },

    refresh: async (refreshToken: string): Promise<ApiResponse<AuthResponseData>> => {
        // Backend: api/auth/refresh
        const response = await api.post<ApiResponse<AuthResponseData>>(Router.Auth.Refresh, { refreshToken });
        return response.data;
    },

    logout: async (refreshToken: string): Promise<void> => {
        // Backend: api/auth/logout  (expects { refreshToken: "..." })
        await api.post(Router.Auth.Logout, { refreshToken });
    }
};
