import { useRef, useState } from 'react';
import { useBulkSelection } from '@/shared/hooks/useBulkSelection';
import { useQuery } from '@/shared/hooks/useQuery';
import lookupService from '@/shared/services/lookup.service';
import { toApiError, unwrap } from '@/lib/api/errors';
import { notify } from '@/shared/utils/notify';
import { t } from '@/i18n/ar/dashboard';
import type { QuestionLevel } from '@/shared/constants/questionLevels';
import type { Question, QuestionsQuery } from '@/shared/types/question';
import { questionBulkService } from '@/modules/dashboard/questions/services/questionBulk.service';
import type { QuestionBulkOperation } from '@/modules/dashboard/questions/types/bulk';

interface Pending {
    operation: QuestionBulkOperation;
    level?: QuestionLevel;
    categoryId?: number;
    subCategoryId?: number;
}

interface Options {
    filters: QuestionsQuery;
    questions: Question[];
    loading: boolean;
    refresh: () => void;
}

/** Selection and bulk operations of the question list. The selection's meta is each question's category. */
export function useQuestionBulkActions({ filters, questions, loading, refresh }: Options) {
    const filterKey = JSON.stringify(filters);
    const selection = useBulkSelection<number>(filterKey);
    const [pending, setPending] = useState<Pending | null>(null);
    const [busy, setBusy] = useState(false);
    const [selectingAll, setSelectingAll] = useState(false);
    // State updates too late to stop a double click.
    const running = useRef(false);

    const pageIds = questions.map((q) => Number(q.id));
    const pageState = selection.pageState(pageIds);
    const togglePage = () => pageState === 'all'
        ? selection.deselect(pageIds)
        : selection.select(questions.map((q) => [Number(q.id), q.categoryId]));

    const selectAll = async () => {
        setSelectingAll(true);
        try {
            const items = await unwrap(questionBulkService.getSelection(filters), t.questions.bulk.selectFailed);
            selection.replace(items.map((item) => [item.id, item.categoryId]), filterKey);
        } catch (error) {
            notify.error(toApiError(error, t.questions.bulk.selectFailed).message);
        } finally {
            setSelectingAll(false);
        }
    };

    // A row on screen knows its category better than what was recorded when it was selected.
    const categoryOf = new Map(selection.selected);
    for (const q of questions) if (categoryOf.has(Number(q.id))) categoryOf.set(Number(q.id), q.categoryId);
    const selectedCategories = [...new Set(categoryOf.values())];
    const sharedCategory = selectedCategories.length === 1 ? selectedCategories[0] : undefined;

    // "Change topic" stays inside the shared category; anything else names the destination category.
    const keepsCategory = pending?.operation === 'topic' && sharedCategory !== undefined;
    const picksTopic = pending?.operation === 'topic' || pending?.operation === 'move';
    const categoryId = keepsCategory ? sharedCategory : pending?.categoryId;
    const topics = useQuery(picksTopic && categoryId ? `bulk-topics:${categoryId}` : null,
        () => unwrap(lookupService.getSubCategories(categoryId), t.categories.modulesLoadFailed), t.categories.modulesLoadFailed);
    // useQuery keeps the previous answer while loading; those topics belong to another category.
    const topicOptions = picksTopic && categoryId && !topics.loading ? topics.data ?? [] : [];

    const ready = pending !== null && selection.count > 0
        && (pending.operation !== 'level' || pending.level !== undefined)
        && (!picksTopic || Boolean(categoryId && pending.subCategoryId));

    const run = (ids: number[], { operation, level, subCategoryId }: Pending) => {
        switch (operation) {
            case 'publish': return questionBulkService.publish(ids);
            case 'unpublish': return questionBulkService.unpublish(ids);
            case 'delete': return questionBulkService.remove(ids);
            case 'level': return questionBulkService.changeLevel(ids, level!);
            default: return keepsCategory
                ? questionBulkService.changeTopic(ids, subCategoryId!)
                : questionBulkService.move(ids, categoryId!, subCategoryId!);
        }
    };

    const confirm = async () => {
        if (!pending || !ready || running.current) return;
        running.current = true;
        setBusy(true);
        try {
            const result = await unwrap(run([...selection.selected.keys()], pending), t.questions.bulk.failed);
            notify.success(t.questions.bulk.done(pending.operation, result.affected, result.unchanged));
            setPending(null);
            selection.clear();
            refresh();
        } catch (error) {
            // The selection and the dialog stay, so the same action can be retried.
            notify.error(toApiError(error, t.questions.bulk.failed).message);
        } finally {
            running.current = false;
            setBusy(false);
        }
    };

    return {
        selection, pageState, pageCount: pageIds.length, togglePage, selectAll, selectingAll,
        disabled: loading || busy,
        pending, busy, ready, confirm,
        open: (operation: QuestionBulkOperation) => setPending({ operation }),
        close: () => setPending(null),
        setLevel: (level: QuestionLevel) => setPending((p) => p && { ...p, level }),
        // A new category always discards the chosen topic.
        setCategory: (next: number) => setPending((p) => p && { ...p, categoryId: next, subCategoryId: undefined }),
        setTopic: (subCategoryId: number) => setPending((p) => p && { ...p, subCategoryId }),
        keepsCategory, picksTopic, categoryId,
        topics: topicOptions,
        topicsLoading: topics.loading,
        topicsError: topics.error?.message,
    };
}

export type QuestionBulkState = ReturnType<typeof useQuestionBulkActions>;
