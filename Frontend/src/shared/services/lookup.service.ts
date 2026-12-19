import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { ApiResponse } from '@/shared/types/api';

export interface LookupDto {
    value: string;
    label: string;
}

const lookupService = {
    getRoles: async () => {
        const response = await api.get<ApiResponse<LookupDto[]>>(Router.Lookups.Roles);
        return response.data;
    },
    getCategories: async () => {
        const response = await api.get<ApiResponse<LookupDto[]>>(Router.Lookups.Categories);
        return response.data;
    },
    getSubCategories: async (categoryId?: number) => {
        const url = categoryId ? `${Router.Lookups.SubCategories}?categoryId=${categoryId}` : Router.Lookups.SubCategories;
        const response = await api.get<ApiResponse<LookupDto[]>>(url);
        return response.data;
    },
    getUsers: async () => {
        const response = await api.get<ApiResponse<LookupDto[]>>(Router.Lookups.Users);
        return response.data;
    },
    getStatuses: async () => {
        const response = await api.get<ApiResponse<LookupDto[]>>(Router.Lookups.Statuses);
        return response.data;
    }
};

export default lookupService;
