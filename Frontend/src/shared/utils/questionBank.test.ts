import { describe, expect, it, vi } from 'vitest';
import { loadSet } from '@/shared/utils/questionBank';
import { questionService } from '@/shared/services/question.service';
import { ok, page, question } from '@/test/fixtures';

const ratings = (count: number) => ({
    ratings: Object.fromEntries(Array.from({ length: count }, (_, i) => [String(i + 1), 'missed' as const])),
});

describe('practice sets', () => {
    it('loads the review set by ids, 100 at a time, with answers and published only', async () => {
        const getPaged = vi.spyOn(questionService, 'getPaged').mockResolvedValue(page([question(1)]));
        await loadSet('review', ratings(150));
        expect(getPaged.mock.calls.map(([query]) => query.ids?.length)).toEqual([100, 50]);
        expect(getPaged.mock.calls[0][0]).toMatchObject({ includeAnswers: true, isActive: true, pageSize: 100 });
    });

    it('asks for nothing when there is nothing to review or the set is malformed', async () => {
        const getPaged = vi.spyOn(questionService, 'getPaged');
        for (const set of ['review', 'category:abc', 'module:', 'level:9', 'nonsense'])
            await expect(loadSet(set, ratings(0))).resolves.toEqual([]);
        expect(getPaged).not.toHaveBeenCalled();
    });

    it('turns a level rank into the API level and follows the pages', async () => {
        const getPaged = vi.spyOn(questionService, 'getPaged')
            .mockResolvedValueOnce(page([question(1)], 2))
            .mockResolvedValueOnce(page([question(2)], 2));
        const list = await loadSet('level:2', ratings(0));
        expect(list.map((q) => q.id)).toEqual([1, 2]);
        expect(getPaged.mock.calls.map(([query]) => [query.level, query.page])).toEqual([[1, 1], [1, 2]]);
    });

    it('reads a module from its own endpoint', async () => {
        const bySubCategory = vi.spyOn(questionService, 'getBySubCategory').mockResolvedValue(ok([question(4)]));
        await expect(loadSet('module:3', ratings(0))).resolves.toHaveLength(1);
        expect(bySubCategory).toHaveBeenCalledWith(3, undefined);
    });
});
