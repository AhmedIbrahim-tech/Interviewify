import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { User, CreateUserDto, UpdateUserDto, UserSummary, UsersQuery } from '@/shared/types/user';
import { ApiResponse, PagedResult } from '@/shared/types/api';

export const userService = {
    getPaged: async (params: UsersQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<User>>> =>
        (await api.get<ApiResponse<PagedResult<User>>>(Router.Users.List, { params, signal })).data,

    getSummary: async (signal?: AbortSignal): Promise<ApiResponse<UserSummary>> =>
        (await api.get<ApiResponse<UserSummary>>(Router.Users.Summary, { signal })).data,

    getById: async (id: number): Promise<ApiResponse<User>> =>
        (await api.get<ApiResponse<User>>(Router.Users.ById(id))).data,

    create: async (data: CreateUserDto): Promise<ApiResponse<User>> =>
        (await api.post<ApiResponse<User>>(Router.Users.List, data)).data,

    update: async (id: number, data: UpdateUserDto): Promise<ApiResponse<User>> =>
        (await api.put<ApiResponse<User>>(Router.Users.ById(id), data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(Router.Users.ById(id))).data,

    toggleStatus: async (id: number): Promise<ApiResponse<User>> =>
        (await api.patch<ApiResponse<User>>(Router.Users.ToggleStatus(id))).data,
};
