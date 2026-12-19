import type { Question } from '@/shared/types/question';

export const ok = <T,>(data: T) => ({ isSuccess: true as const, data });

export const page = <T,>(items: T[], totalPages = 1) =>
    ok({ items, totalCount: items.length, pageIndex: 1, pageSize: 100, totalPages });

export const question = (id: number, extra: Partial<Question> = {}): Question => ({
    id,
    title: `Question ${id}`,
    titleAr: `السؤال رقم ${id}`,
    answer: `Answer ${id}`,
    answerAr: `الإجابة ${id}`,
    categoryId: 1,
    subCategoryId: 2,
    level: 'Junior',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    version: 'V1',
    ...extra,
});
