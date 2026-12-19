import api from '@/config/api';
import { ApiResponse } from '@/types/api';

export const uploadService = {
    upload: async (file: File, folder: string = 'general'): Promise<ApiResponse<string>> => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post<ApiResponse<string>>('/uploads/general', formData, {
            params: { folder },
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};
