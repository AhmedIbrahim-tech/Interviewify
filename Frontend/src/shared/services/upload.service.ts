import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { ApiResponse } from '@/shared/types/api';

export const uploadService = {
    upload: async (file: File, folder: string = 'general'): Promise<ApiResponse<string>> => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post<ApiResponse<string>>(Router.Uploads.General, formData, {
            params: { folder },
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};
