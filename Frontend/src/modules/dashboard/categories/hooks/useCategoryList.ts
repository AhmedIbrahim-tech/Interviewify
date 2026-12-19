import { useEffect } from 'react';
import { useViewMode } from '@/shared/hooks/useViewMode';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchCategories as fetchCategoriesLookup } from '@/store/slices/lookup.slice';
import { categoryService } from '@/shared/services/category.service';
import { subCategoryService } from '@/shared/services/subCategory.service';
import { unwrap } from '@/lib/api/errors';
import { readInt, readOption, readPage, readPageSize, readSort } from '@/shared/utils/listQuery';
import { useQuery } from '@/shared/hooks/useQuery';
import { usePageInRange, useSearchBox, useUrlQuery } from '@/shared/hooks/useUrlQuery';
import { t } from '@/i18n/ar/dashboard';
import type { CategoriesQuery, Category, ModulesQuery } from '@/shared/types/category';

const CATEGORY_SORTS = ['DisplayOrder', 'Name', 'Id'] as const;
const MODULE_SORTS = ['DisplayOrder', 'Name', 'Category'] as const;
const STATES = ['active', 'inactive'] as const;

/** The two lists of the page (categories and modules), their URL state and the tab counts. */
export function useCategoryList() {
    const dispatch = useAppDispatch();
    const categoryOptions = useAppSelector((state) => state.lookups.categories);
    const { params, setQuery } = useUrlQuery();
    const { draft, setDraft, search } = useSearchBox();
    const tab = params.get('tab') === 'modules' ? 'modules' : 'categories';
    const isCategories = tab === 'categories';
    const state = readOption(params, 'status', STATES);
    const categoryId = readInt(params, 'category');
    const categorySort = readSort(params, CATEGORY_SORTS, 'DisplayOrder', 'asc');
    const moduleSort = readSort(params, MODULE_SORTS, 'DisplayOrder', 'asc');
    const page = readPage(params);
    const pageSize = readPageSize(params);

    const categoryQuery: CategoriesQuery = {
        search: search || undefined, isActive: state && state === 'active',
        sortBy: categorySort.sortBy, sortDescending: categorySort.sortDescending, page, pageSize,
    };
    const moduleQuery: ModulesQuery = {
        search: search || undefined, categoryId,
        sortBy: moduleSort.sortBy, sortDescending: moduleSort.sortDescending, page, pageSize,
    };
    const categoryList = useQuery(isCategories ? JSON.stringify(categoryQuery) : null,
        (signal) => unwrap(categoryService.getPaged(categoryQuery, signal), t.categories.loadFailed), t.categories.loadFailed);
    const moduleList = useQuery(isCategories ? null : JSON.stringify(moduleQuery),
        (signal) => unwrap(subCategoryService.getPaged(moduleQuery, signal), t.categories.modulesLoadFailed), t.categories.modulesLoadFailed);
    // The tabs show how many there are in all, whatever is filtered.
    const totals = useQuery('totals', async (signal) => {
        const [categories, modules] = await Promise.all([
            unwrap(categoryService.getPaged({ pageSize: 1 }, signal)),
            unwrap(subCategoryService.getPaged({ pageSize: 1 }, signal)),
        ]);
        return { categories: categories.totalCount, modules: modules.totalCount };
    });
    const list = isCategories ? categoryList : moduleList;
    usePageInRange(page, list.data?.totalPages, list.loading);
    const categories = categoryList.data?.items ?? [];
    const subCategories = moduleList.data?.items ?? [];

    const [viewMode, setViewMode] = useViewMode({ storageKey: 'interviewify.dashboard.categories.viewMode.v1' });

    useEffect(() => {
        dispatch(fetchCategoriesLookup());
    }, [dispatch]);

    /** After any change: the list, the tab counts and the category pickers. */
    const refresh = () => {
        list.reload();
        totals.reload();
        dispatch(fetchCategoriesLookup());
    };
    const switchTab = (next: 'categories' | 'modules', category?: string | number) =>
        setQuery({ tab: next === 'modules' ? next : null, category, q: null, status: null, sort: null, dir: null });
    const showModules = (cat: Category) => switchTab('modules', cat.id);
    const filtered = Boolean(search || (isCategories ? state : categoryId));
    const clearFilters = () => { setDraft(''); setQuery({ q: null, status: null, category: null }); };

    const paging = {
        page,
        pageSize,
        total: list.data?.totalCount ?? 0,
        onPage: (next: number) => setQuery({ page: next }),
        onPageSize: (size: number) => setQuery({ size }),
    };
    const sorting = (sort: { sortBy: string; direction: 'asc' | 'desc' }) => ({
        sortKey: sort.sortBy,
        sortDirection: sort.direction,
        onSort: (key: string, direction: 'asc' | 'desc') => setQuery({ sort: key, dir: direction }),
    });
    return {
        categoryOptions, isCategories, search, draft, setDraft, setQuery, state, categoryId,
        categorySort, moduleSort, categoryList, moduleList, totals, list, categories, subCategories,
        viewMode, setViewMode, paging, sorting, refresh, switchTab, showModules, filtered, clearFilters,
    };
}

export type CategoryListState = ReturnType<typeof useCategoryList>;
