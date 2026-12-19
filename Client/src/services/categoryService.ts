import api from '@/config/api';
import { CategoriesQuery, Category, CreateCategoryPayload, UpdateCategoryPayload } from '@/types/category';
import { ApiResponse, PagedResult } from '@/types/api';

export const categoryService = {
    getAll: async (activeOnly: boolean, signal?: AbortSignal): Promise<ApiResponse<Category[]>> =>
        (await api.get<ApiResponse<Category[]>>('/categories', { params: activeOnly ? { activeOnly } : undefined, signal })).data,

    getPaged: async (params: CategoriesQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<Category>>> =>
        (await api.get<ApiResponse<PagedResult<Category>>>('/categories/paged', { params, signal })).data,

    getById: async (id: number, signal?: AbortSignal): Promise<ApiResponse<Category>> =>
        (await api.get<ApiResponse<Category>>(`/categories/${id}`, { signal })).data,

    create: async (data: CreateCategoryPayload): Promise<ApiResponse<Category>> =>
        (await api.post<ApiResponse<Category>>('/categories', data)).data,

    update: async (id: number, data: UpdateCategoryPayload): Promise<ApiResponse<Category>> =>
        (await api.put<ApiResponse<Category>>(`/categories/${id}`, data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(`/categories/${id}`)).data,
};
