import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { CategoriesQuery, Category, CreateCategoryPayload, UpdateCategoryPayload } from '@/shared/types/category';
import { ApiResponse, PagedResult } from '@/shared/types/api';

export const categoryService = {
    getAll: async (activeOnly: boolean, signal?: AbortSignal): Promise<ApiResponse<Category[]>> =>
        (await api.get<ApiResponse<Category[]>>(Router.Categories.List, { params: activeOnly ? { activeOnly } : undefined, signal })).data,

    getPaged: async (params: CategoriesQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<Category>>> =>
        (await api.get<ApiResponse<PagedResult<Category>>>(Router.Categories.Paged, { params, signal })).data,

    getById: async (id: number, signal?: AbortSignal): Promise<ApiResponse<Category>> =>
        (await api.get<ApiResponse<Category>>(Router.Categories.ById(id), { signal })).data,

    create: async (data: CreateCategoryPayload): Promise<ApiResponse<Category>> =>
        (await api.post<ApiResponse<Category>>(Router.Categories.List, data)).data,

    update: async (id: number, data: UpdateCategoryPayload): Promise<ApiResponse<Category>> =>
        (await api.put<ApiResponse<Category>>(Router.Categories.ById(id), data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(Router.Categories.ById(id))).data,
};
