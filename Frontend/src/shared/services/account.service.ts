import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { User } from '@/shared/types/user';
import { ApiResponse } from '@/shared/types/api';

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
        (await api.get<ApiResponse<StatsDto>>(Router.Account.Stats, { signal })).data,

    getProfile: async (signal?: AbortSignal): Promise<ApiResponse<User>> =>
        (await api.get<ApiResponse<User>>(Router.Account.Profile, { signal })).data,

    updateProfile: async (data: UpdateProfileDto): Promise<ApiResponse<User>> =>
        (await api.put<ApiResponse<User>>(Router.Account.Profile, data)).data,
};
