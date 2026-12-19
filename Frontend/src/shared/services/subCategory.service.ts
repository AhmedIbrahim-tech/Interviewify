import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { ModulesQuery, SubCategory, UpdateModulePayload } from '@/shared/types/category';
import { ApiResponse, PagedResult } from '@/shared/types/api';

export const subCategoryService = {
    getPaged: async (params: ModulesQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<SubCategory>>> =>
        (await api.get<ApiResponse<PagedResult<SubCategory>>>(Router.SubCategories.Paged, { params, signal })).data,

    getById: async (id: number, signal?: AbortSignal): Promise<ApiResponse<SubCategory>> =>
        (await api.get<ApiResponse<SubCategory>>(Router.SubCategories.ById(id), { signal })).data,

    create: async (data: { name: string; categoryId: number; displayOrder?: number }): Promise<ApiResponse<SubCategory>> =>
        (await api.post<ApiResponse<SubCategory>>(Router.SubCategories.List, data)).data,

    update: async (id: number, data: UpdateModulePayload): Promise<ApiResponse<SubCategory>> =>
        (await api.put<ApiResponse<SubCategory>>(Router.SubCategories.ById(id), data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(Router.SubCategories.ById(id))).data,
};
