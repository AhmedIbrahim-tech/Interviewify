import api from '@/config/api';
import { User, CreateUserDto, UpdateUserDto, UserSummary, UsersQuery } from '@/types/user';
import { ApiResponse, PagedResult } from '@/types/api';

export const userService = {
    getPaged: async (params: UsersQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<User>>> =>
        (await api.get<ApiResponse<PagedResult<User>>>('/users', { params, signal })).data,

    getSummary: async (signal?: AbortSignal): Promise<ApiResponse<UserSummary>> =>
        (await api.get<ApiResponse<UserSummary>>('/users/summary', { signal })).data,

    getById: async (id: number): Promise<ApiResponse<User>> =>
        (await api.get<ApiResponse<User>>(`/users/${id}`)).data,

    create: async (data: CreateUserDto): Promise<ApiResponse<User>> =>
        (await api.post<ApiResponse<User>>('/users', data)).data,

    update: async (id: number, data: UpdateUserDto): Promise<ApiResponse<User>> =>
        (await api.put<ApiResponse<User>>(`/users/${id}`, data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(`/users/${id}`)).data,

    toggleStatus: async (id: number): Promise<ApiResponse<User>> =>
        (await api.patch<ApiResponse<User>>(`/users/${id}/toggle-status`)).data,
};
