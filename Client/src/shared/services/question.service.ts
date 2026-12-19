import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import { Question, QuestionListItem, QuestionsQuery, QuestionStatusCounts, CreateQuestionDto, UpdateQuestionDto } from '@/shared/types/question';
import { ApiResponse, PagedResult } from '@/shared/types/api';

export const questionService = {
    getPaged: async (params: QuestionsQuery, signal?: AbortSignal): Promise<ApiResponse<PagedResult<QuestionListItem>>> =>
        (await api.get<ApiResponse<PagedResult<QuestionListItem>>>(Router.Questions.List, { params, signal })).data,

    getStatusCounts: async (signal?: AbortSignal): Promise<ApiResponse<QuestionStatusCounts>> =>
        (await api.get<ApiResponse<QuestionStatusCounts>>(Router.Questions.StatusCounts, { signal })).data,

    getById: async (id: number, signal?: AbortSignal): Promise<ApiResponse<Question>> =>
        (await api.get<ApiResponse<Question>>(Router.Questions.ById(id), { signal })).data,

    getBySubCategory: async (subCategoryId: number, signal?: AbortSignal): Promise<ApiResponse<Question[]>> =>
        (await api.get<ApiResponse<Question[]>>(Router.Questions.BySubCategory(subCategoryId), { signal })).data,

    getByCategory: async (categoryId: number, signal?: AbortSignal): Promise<ApiResponse<Question[]>> =>
        (await api.get<ApiResponse<Question[]>>(Router.Questions.ByCategory(categoryId), { signal })).data,

    create: async (data: CreateQuestionDto): Promise<ApiResponse<Question>> =>
        (await api.post<ApiResponse<Question>>(Router.Questions.List, data)).data,

    update: async (id: number, data: UpdateQuestionDto): Promise<ApiResponse<Question>> =>
        (await api.put<ApiResponse<Question>>(Router.Questions.ById(id), data)).data,

    remove: async (id: number): Promise<ApiResponse<boolean>> =>
        (await api.delete<ApiResponse<boolean>>(Router.Questions.ById(id))).data,

    toggleStatus: async (id: number): Promise<ApiResponse<Question>> =>
        (await api.patch<ApiResponse<Question>>(Router.Questions.ToggleStatus(id))).data,
};
