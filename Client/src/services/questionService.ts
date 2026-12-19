import api from '@/config/api';
import { Question, QuestionListItem, QuestionsQuery, QuestionStatusCounts, CreateQuestionDto, UpdateQuestionDto } from '@/types/question';
import { ApiResponse, PagedResult } from '@/types/api';

export const questionService = {
    getPaged: async (params: QuestionsQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<QuestionListItem>>> =>
        (await api.get<ApiResponse<PagedResult<QuestionListItem>>>('/questions', { params, signal })).data,

    getStatusCounts: async (signal?: AbortSignal): Promise<ApiResponse<QuestionStatusCounts>> =>
        (await api.get<ApiResponse<QuestionStatusCounts>>('/questions/status-counts', { signal })).data,

    getById: async (id: number, signal?: AbortSignal): Promise<ApiResponse<Question>> =>
        (await api.get<ApiResponse<Question>>(`/questions/${id}`, { signal })).data,

    getBySubCategory: async (subCategoryId: number, signal?: AbortSignal): Promise<ApiResponse<Question[]>> =>
        (await api.get<ApiResponse<Question[]>>(`/questions/by-subcategory/${subCategoryId}`, { signal })).data,

    getByCategory: async (categoryId: number, signal?: AbortSignal): Promise<ApiResponse<Question[]>> =>
        (await api.get<ApiResponse<Question[]>>(`/questions/by-category/${categoryId}`, { signal })).data,

    create: async (data: CreateQuestionDto): Promise<ApiResponse<Question>> =>
        (await api.post<ApiResponse<Question>>('/questions', data)).data,

    update: async (id: number, data: UpdateQuestionDto): Promise<ApiResponse<Question>> =>
        (await api.put<ApiResponse<Question>>(`/questions/${id}`, data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(`/questions/${id}`)).data,

    toggleStatus: async (id: number): Promise<ApiResponse<Question>> =>
        (await api.patch<ApiResponse<Question>>(`/questions/${id}/toggle-status`)).data,
};
