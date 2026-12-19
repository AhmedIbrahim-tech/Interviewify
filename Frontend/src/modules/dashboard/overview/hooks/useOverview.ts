import { accountService } from '@/shared/services/account.service';
import { categoryService } from '@/shared/services/category.service';
import { useAppSelector } from '@/store/hooks';
import { unwrap } from '@/lib/api/errors';
import { useQuery } from '@/shared/hooks/useQuery';
import { t } from '@/i18n/ar/dashboard';

export function useOverview() {
    const isAdmin = useAppSelector((state) => state.auth.user?.role === 'Admin');
    const counts = useQuery('stats', (signal) => unwrap(accountService.getStats(signal), t.home.loadError), t.home.loadError);
    const recent = useQuery('recent', (signal) =>
        unwrap(categoryService.getPaged({ sortBy: 'Id', sortDescending: true, pageSize: 10 }, signal), t.home.loadError), t.home.loadError);
    const stats = counts.data;
    const recentCategories = recent.data?.items ?? [];
    const loading = counts.loading || recent.loading;
    const error = counts.error ?? recent.error;
    const failed = Boolean(error);
    const retry = () => { counts.reload(); recent.reload(); };

    const actions = [
        { href: '/dashboard/questions', title: t.home.questions, detail: t.home.questionsDetail },
        { href: '/dashboard/categories', title: t.home.categoriesTitle, detail: t.home.categoriesDetail },
        ...(isAdmin ? [{ href: '/dashboard/users', title: t.home.users, detail: t.home.usersDetail }] : []),
    ];

    return {
        isAdmin,
        stats,
        recentCategories,
        loading,
        error,
        failed,
        retry,
        actions,
    };
}
