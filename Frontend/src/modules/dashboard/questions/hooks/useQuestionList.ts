import { useEffect } from 'react';
import { useViewMode } from '@/shared/hooks/useViewMode';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchCategories, fetchSubCategories } from '@/store/slices/lookup.slice';
import { questionService } from '@/shared/services/question.service';
import { unwrap } from '@/lib/api/errors';
import { readInt, readOption, readPage, readPageSize, readSort } from '@/shared/utils/listQuery';
import { useQuery } from '@/shared/hooks/useQuery';
import { usePageInRange, useSearchBox, useUrlQuery } from '@/shared/hooks/useUrlQuery';
import { t } from '@/i18n/ar/dashboard';
import type { Question, QuestionListItem, QuestionsQuery } from '@/shared/types/question';

const STATUSES = ['published', 'draft'] as const;
const SORTS = ['CreatedAt', 'Title', 'Level', 'Status'] as const;
const toRow = (item: QuestionListItem): Question => ({ ...item, answer: '' });

/** The question list, its filters in the URL and their lookups. `editorOpen` says the editor is using the lookups. */
export function useQuestionList(editorOpen: boolean) {
    const dispatch = useAppDispatch();
    const isAdmin = useAppSelector((state) => state.auth.user?.role === 'Admin');
    const { categories, subCategories } = useAppSelector(state => state.lookups);
    const { params, setQuery } = useUrlQuery();
    const { draft, setDraft, search } = useSearchBox();
    const [viewMode, setViewMode] = useViewMode({ storageKey: 'interviewify.dashboard.questions.viewMode.v1' });

    const status = isAdmin ? readOption(params, 'status', STATUSES) : undefined;
    const level = readInt(params, 'level', 0, 4);
    const categoryId = readInt(params, 'categoryId');
    const subCategoryId = categoryId ? readInt(params, 'subCategoryId') : undefined;
    const sort = readSort(params, SORTS, 'CreatedAt', 'desc');
    const page = readPage(params);
    const pageSize = readPageSize(params);
    const filters: QuestionsQuery = {
        search: search || undefined, level, categoryId, subCategoryId,
        isActive: status && status === 'published',
    };
    const query: QuestionsQuery = {
        ...filters,
        sortBy: sort.sortBy, sortDescending: sort.sortDescending, page, pageSize,
    };

    const list = useQuery(JSON.stringify(query),
        (signal) => unwrap(questionService.getPaged(query, signal), t.questions.loadFailed), t.questions.loadFailed);
    // Draft counts are for admins only.
    const statusCounts = useQuery(isAdmin ? 'counts' : null, (signal) => unwrap(questionService.getStatusCounts(signal)));
    usePageInRange(page, list.data?.totalPages, list.loading);
    const questions = list.data?.items.map(toRow) ?? [];
    const refresh = () => { list.reload(); statusCounts.reload(); };

    useEffect(() => {
        dispatch(fetchCategories());
    }, [dispatch]);

    // The editor shares the module lookup, so reload the filter's modules once it closes.
    useEffect(() => {
        if (categoryId && !editorOpen) {
            dispatch(fetchSubCategories(categoryId));
        }
    }, [dispatch, categoryId, editorOpen]);

    const filtered = Boolean(search || level !== undefined || categoryId || subCategoryId || status);
    const resetFilters = () => {
        setDraft('');
        setQuery({ q: null, level: null, categoryId: null, subCategoryId: null, status: null });
    };

    const firstLoad = list.loading && !list.data;
    const paging = {
        page,
        pageSize,
        total: list.data?.totalCount ?? 0,
        onPage: (next: number) => setQuery({ page: next }),
        onPageSize: (size: number) => setQuery({ size }),
    };

    return {
        isAdmin, categories, subCategories, setQuery, draft, setDraft, viewMode, setViewMode,
        status, level, categoryId, subCategoryId, sort, list, statusCounts, questions, refresh,
        filtered, resetFilters, firstLoad, paging, filters,
    };
}

export type QuestionListState = ReturnType<typeof useQuestionList>;
