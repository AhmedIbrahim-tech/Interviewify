import api from '@/config/api';
import { User } from '@/types/user';
import { ApiResponse } from '@/types/api';

export interface StatsDto {
    categoryCount: number;
    questionCount: number;
    userCount: number | null;
}

export interface UpdateProfileDto {
    fullName: string;
    email: string;
    profilePicture?: string;
    version?: string | null;
}

export const accountService = {
    getStats: async (signal?: AbortSignal): Promise<ApiResponse<StatsDto>> =>
        (await api.get<ApiResponse<StatsDto>>('/account/stats', { signal })).data,

    getProfile: async (signal?: AbortSignal): Promise<ApiResponse<User>> =>
        (await api.get<ApiResponse<User>>('/account/profile', { signal })).data,

    updateProfile: async (data: UpdateProfileDto): Promise<ApiResponse<User>> =>
        (await api.put<ApiResponse<User>>('/account/profile', data)).data,
};
