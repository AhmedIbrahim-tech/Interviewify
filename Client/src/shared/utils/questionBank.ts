import { unwrap } from '@/lib/api/errors';
import { needsReview, type Progress } from '@/shared/utils/progress';
import { categoryService } from '@/shared/services/category.service';
import { questionService } from '@/shared/services/question.service';
import type { Category } from '@/shared/types/category';
import type { Question, QuestionListItem, QuestionsQuery } from '@/shared/types/question';

/** The API's caps: ids per request and rows per page. */
const MAX = 100;

const toQuestion = (item: QuestionListItem): Question => ({ ...item, answer: item.answer ?? '' });

/** Every published question, with answers, for the given categories. */
export async function loadQuestions(categories: Category[], signal?: AbortSignal): Promise<Question[]> {
    const lists = await Promise.all(categories.map((c) => unwrap(questionService.getByCategory(Number(c.id), signal))));
    return lists.flat();
}

/** Follows the pages of a published-questions query. */
async function loadAllPages(query: QuestionsQuery, signal?: AbortSignal): Promise<Question[]> {
    const found: Question[] = [];
    for (let page = 1; ; page++) {
        const result = await unwrap(questionService.getPaged(
            { ...query, isActive: true, publicOnly: true, includeAnswers: true, page, pageSize: MAX }, signal));
        found.push(...result.items.map(toQuestion));
        if (page >= result.totalPages) return found;
    }
}

export async function loadByIds(ids: number[], signal?: AbortSignal): Promise<Question[]> {
    const chunks = Array.from({ length: Math.ceil(ids.length / MAX) }, (_, i) => ids.slice(i * MAX, (i + 1) * MAX));
    const lists = await Promise.all(chunks.map((chunk) =>
        loadAllPages({ ids: chunk, sortBy: 'CreatedAt', sortDescending: false }, signal)));
    return lists.flat();
}

export const reviewIds = (progress: Progress) =>
    Object.entries(progress.ratings)
        .filter(([id, rating]) => /^\d+$/.test(id) && needsReview(rating))
        .map(([id]) => Number(id));

/** A practice set is named in the URL: all, review, category:1, module:3 or level:2 (rank 1 to 4). */
export async function loadSet(set: string, progress: Progress, signal?: AbortSignal): Promise<Question[]> {
    const [kind, raw] = set.split(':');
    const value = /^\d+$/.test(raw ?? '') ? Number(raw) : 0;
    switch (kind) {
        case 'all': {
            const categories = await unwrap(categoryService.getAll(true, signal));
            return loadQuestions(categories, signal);
        }
        case 'review':
            return loadByIds(reviewIds(progress), signal);
        case 'category':
            return value ? unwrap(questionService.getByCategory(value, signal)) : [];
        case 'module':
            return value ? unwrap(questionService.getBySubCategory(value, signal)) : [];
        case 'level':
            return value >= 1 && value <= 4
                ? loadAllPages({ level: value - 1, sortBy: 'CreatedAt', sortDescending: false }, signal)
                : [];
        default:
            return [];
    }
}
