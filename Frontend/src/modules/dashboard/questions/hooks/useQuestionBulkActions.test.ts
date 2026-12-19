import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useQuestionBulkActions } from '@/modules/dashboard/questions/hooks/useQuestionBulkActions';
import { questionBulkService } from '@/modules/dashboard/questions/services/questionBulk.service';
import lookupService from '@/shared/services/lookup.service';
import { notify } from '@/shared/utils/notify';
import { t } from '@/i18n/ar/dashboard';
import { ok, question } from '@/test/fixtures';
import type { Question, QuestionsQuery } from '@/shared/types/question';

const page = [question(1, { categoryId: 1 }), question(2, { categoryId: 1 })];

function setup(questions: Question[] = page) {
    const refresh = vi.fn();
    const hook = renderHook(
        (props: { filters: QuestionsQuery; questions: Question[] }) => useQuestionBulkActions({ ...props, loading: false, refresh }),
        { initialProps: { filters: {}, questions } },
    );
    return { ...hook, refresh };
}

afterEach(() => vi.restoreAllMocks());

describe('useQuestionBulkActions', () => {
    it('selects the page, keeps it across pages, and reports partial selection', () => {
        const { result, rerender } = setup();
        act(() => result.current.togglePage());
        expect(result.current.selection.count).toBe(2);
        expect(result.current.pageState).toBe('all');

        rerender({ filters: {}, questions: [question(3)] });
        expect(result.current.selection.count).toBe(2);
        expect(result.current.pageState).toBe('none');

        rerender({ filters: {}, questions: page });
        act(() => result.current.selection.toggle(1, 1));
        expect(result.current.pageState).toBe('some');
        act(() => result.current.togglePage());
        expect(result.current.pageState).toBe('all');
        act(() => result.current.togglePage());
        expect(result.current.selection.count).toBe(0);
    });

    it('clears the selection when the filters change, and ignores a late "select all"', async () => {
        let answer: (value: Awaited<ReturnType<typeof questionBulkService.getSelection>>) => void = () => {};
        vi.spyOn(questionBulkService, 'getSelection').mockReturnValue(new Promise((resolve) => { answer = resolve; }));
        const { result, rerender } = setup();
        act(() => result.current.togglePage());
        let selecting: Promise<void> = Promise.resolve();
        act(() => { selecting = result.current.selectAll(); });

        rerender({ filters: { search: 'LINQ' }, questions: page });
        expect(result.current.selection.count).toBe(0);
        await act(async () => { answer(ok([{ id: 9, categoryId: 1 }])); await selecting; });
        expect(result.current.selection.count).toBe(0);
    });

    it('submits once, then clears the selection, refreshes and reports the affected count', async () => {
        vi.spyOn(questionBulkService, 'getSelection').mockResolvedValue(ok([1, 2, 3].map((id) => ({ id, categoryId: 1 }))));
        const publish = vi.spyOn(questionBulkService, 'publish').mockResolvedValue(ok({ affected: 2, unchanged: 1 }));
        const success = vi.spyOn(notify, 'success');
        const { result, refresh } = setup();
        await act(() => result.current.selectAll());
        act(() => result.current.open('publish'));

        await act(async () => { await Promise.all([result.current.confirm(), result.current.confirm()]); });

        expect(publish).toHaveBeenCalledTimes(1);
        expect(publish).toHaveBeenCalledWith([1, 2, 3]);
        expect(success).toHaveBeenCalledTimes(1);
        expect(success).toHaveBeenCalledWith('تم نشر سؤالين. دون تغيير: 1.');
        expect(result.current.selection.count).toBe(0);
        expect(result.current.pending).toBeNull();
        expect(refresh).toHaveBeenCalledTimes(1);
    });

    it('keeps the selection and the dialog when the operation fails', async () => {
        vi.spyOn(questionBulkService, 'remove').mockRejectedValue(new Error('boom'));
        const error = vi.spyOn(notify, 'error');
        const { result, refresh } = setup();
        act(() => result.current.togglePage());
        act(() => result.current.open('delete'));

        await act(() => result.current.confirm());

        expect(error).toHaveBeenCalledTimes(1);
        expect(error).toHaveBeenCalledWith(t.questions.bulk.failed);
        expect(result.current.selection.count).toBe(2);
        expect(result.current.pending?.operation).toBe('delete');
        expect(refresh).not.toHaveBeenCalled();
    });

    it('changes the topic inside a shared category, and resets the topic with the category otherwise', async () => {
        vi.spyOn(lookupService, 'getSubCategories').mockResolvedValue(ok([{ value: '5', label: 'Topic' }]));
        const topic = vi.spyOn(questionBulkService, 'changeTopic').mockResolvedValue(ok({ affected: 2, unchanged: 0 }));
        const move = vi.spyOn(questionBulkService, 'move').mockResolvedValue(ok({ affected: 2, unchanged: 0 }));

        const shared = setup();
        act(() => shared.result.current.togglePage());
        act(() => shared.result.current.open('topic'));
        expect(shared.result.current.categoryId).toBe(1);
        await waitFor(() => expect(shared.result.current.topics).toHaveLength(1));
        act(() => shared.result.current.setTopic(5));
        await act(() => shared.result.current.confirm());
        expect(topic).toHaveBeenCalledWith([1, 2], 5);

        const mixed = setup([question(1, { categoryId: 1 }), question(2, { categoryId: 2 })]);
        act(() => mixed.result.current.togglePage());
        act(() => mixed.result.current.open('topic'));
        expect(mixed.result.current.keepsCategory).toBe(false);
        expect(mixed.result.current.categoryId).toBeUndefined();
        act(() => mixed.result.current.setCategory(3));
        act(() => mixed.result.current.setTopic(5));
        expect(mixed.result.current.ready).toBe(true);
        act(() => mixed.result.current.setCategory(4));
        expect(mixed.result.current.pending?.subCategoryId).toBeUndefined();
        expect(mixed.result.current.ready).toBe(false);
        act(() => mixed.result.current.setTopic(5));
        await act(() => mixed.result.current.confirm());
        expect(move).toHaveBeenCalledWith([1, 2], 4, 5);
    });
});
