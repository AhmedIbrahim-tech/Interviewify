import api from '@/config/api';
import { ModulesQuery, SubCategory, UpdateModulePayload } from '@/types/category';
import { ApiResponse, PagedResult } from '@/types/api';

export const subCategoryService = {
    getPaged: async (params: ModulesQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<SubCategory>>> =>
        (await api.get<ApiResponse<PagedResult<SubCategory>>>('/subcategories/paged', { params, signal })).data,

    getById: async (id: number, signal?: AbortSignal): Promise<ApiResponse<SubCategory>> =>
        (await api.get<ApiResponse<SubCategory>>(`/subcategories/${id}`, { signal })).data,

    create: async (data: { name: string; categoryId: number; displayOrder?: number }): Promise<ApiResponse<SubCategory>> =>
        (await api.post<ApiResponse<SubCategory>>('/subcategories', data)).data,

    update: async (id: number, data: UpdateModulePayload): Promise<ApiResponse<SubCategory>> =>
        (await api.put<ApiResponse<SubCategory>>(`/subcategories/${id}`, data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(`/subcategories/${id}`)).data,
};
