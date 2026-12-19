import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useViewMode } from '@/shared/hooks/useViewMode';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchRoles } from '@/store/slices/lookup.slice';
import { userService } from '@/modules/dashboard/users/services/user.service';
import { unwrap } from '@/lib/api/errors';
import { readOption, readPage, readPageSize, readSort } from '@/shared/utils/listQuery';
import { useQuery } from '@/shared/hooks/useQuery';
import { usePageInRange, useSearchBox, useUrlQuery } from '@/shared/hooks/useUrlQuery';
import { t } from '@/i18n/ar/dashboard';
import type { UsersQuery } from '@/shared/types/user';

const SORTS = ['Name', 'Email', 'Role', 'Status'] as const;
export const ROLES = ['Admin', 'User'] as const;
const STATES = ['Active', 'Inactive'] as const;

/** The admin-only user list: URL state, counts and paging. */
export function useUserList() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);
    useEffect(() => {
        if (user && user.role !== 'Admin') {
            router.replace('/dashboard');
        }
    }, [user, router]);

    const [viewMode, setViewMode] = useViewMode({ storageKey: 'interviewify.dashboard.users.viewMode.v1' });

    const { params, setQuery } = useUrlQuery();
    const { draft, setDraft, search } = useSearchBox();
    const role = readOption(params, 'role', ROLES);
    const state = readOption(params, 'status', STATES);
    const sort = readSort(params, SORTS, 'Name', 'asc');
    const page = readPage(params);
    const pageSize = readPageSize(params);
    const query: UsersQuery = {
        search: search || undefined, role, status: state,
        sortBy: sort.sortBy, sortDescending: sort.sortDescending, page, pageSize,
    };
    const isAdmin = user?.role === 'Admin';
    const list = useQuery(isAdmin ? JSON.stringify(query) : null,
        (signal) => unwrap(userService.getPaged(query, signal), t.users.loadFailed), t.users.loadFailed);
    const summary = useQuery(isAdmin ? 'summary' : null,
        (signal) => unwrap(userService.getSummary(signal), t.users.loadFailed), t.users.loadFailed);
    usePageInRange(page, list.data?.totalPages, list.loading);
    const users = list.data?.items ?? [];
    const refresh = () => { list.reload(); summary.reload(); };
    const filtered = Boolean(search || role || state);
    const clearFilters = () => { setDraft(''); setQuery({ q: null, role: null, status: null }); };

    useEffect(() => {
        dispatch(fetchRoles());
    }, [dispatch]);

    const paging = {
        page,
        pageSize,
        total: list.data?.totalCount ?? 0,
        onPage: (next: number) => setQuery({ page: next }),
        onPageSize: (size: number) => setQuery({ size }),
    };

    return { viewMode, setViewMode, draft, setDraft, search, setQuery, role, state, sort, list, summary, users, refresh, filtered, clearFilters, paging };
}

export type UserListState = ReturnType<typeof useUserList>;
