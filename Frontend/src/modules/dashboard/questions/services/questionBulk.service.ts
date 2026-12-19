import api from '@/lib/api/api';
import { Router } from '@/lib/api/router';
import type { ApiResponse } from '@/shared/types/api';
import type { QuestionLevel } from '@/shared/constants/questionLevels';
import type { QuestionsQuery } from '@/shared/types/question';
import type { BulkOperationResult, QuestionSelectionItem } from '@/modules/dashboard/questions/types/bulk';

const post = async (url: string, body: object) =>
    (await api.post<ApiResponse<BulkOperationResult>>(url, body)).data;

export const questionBulkService = {
    getSelection: async (params: QuestionsQuery): Promise<ApiResponse<QuestionSelectionItem[]>> =>
        (await api.get<ApiResponse<QuestionSelectionItem[]>>(Router.Questions.Selection, { params })).data,
    publish: (ids: number[]) => post(Router.Questions.BulkPublish, { ids }),
    unpublish: (ids: number[]) => post(Router.Questions.BulkUnpublish, { ids }),
    remove: (ids: number[]) => post(Router.Questions.BulkDelete, { ids }),
    changeLevel: (ids: number[], level: QuestionLevel) => post(Router.Questions.BulkLevel, { ids, level }),
    changeTopic: (ids: number[], subCategoryId: number) => post(Router.Questions.BulkTopic, { ids, subCategoryId }),
    move: (ids: number[], categoryId: number, subCategoryId: number) => post(Router.Questions.BulkMove, { ids, categoryId, subCategoryId }),
};
