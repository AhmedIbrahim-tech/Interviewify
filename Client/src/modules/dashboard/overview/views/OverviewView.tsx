"use client";

import { t } from '@/i18n/ar/dashboard';
import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout';
import { PageHeader } from '@/shared/components/PageHeader';
import { StatsCard } from '@/modules/dashboard/overview/components/StatsCard';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { LoadError, Skeletons } from '@/shared/components/states';
import { accountService } from '@/shared/services/account.service';
import { categoryService } from '@/shared/services/category.service';
import { useAppSelector } from '@/store/hooks';
import { unwrap } from '@/lib/api/errors';
import { useQuery } from '@/shared/hooks/useQuery';

const OverviewView = () => {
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

    return (
        <DashboardLayout>
            <PageHeader title={t.home.title} subtitle={t.home.subtitle} />

            {error && <LoadError message={error.message} onRetry={retry} />}

            {loading ? (
                <div className="counts" aria-hidden>
                    {[1, 2, 3].map((i) => <span key={i} className="skeleton h-12 w-36" />)}
                </div>
            ) : stats && (
                <div className="counts">
                    <StatsCard title={t.home.categories} value={stats.categoryCount} href="/dashboard/categories" />
                    <StatsCard title={t.home.questions} value={stats.questionCount} href="/dashboard/questions" />
                    {isAdmin && stats.userCount != null && <StatsCard title={t.home.users} value={stats.userCount} href="/dashboard/users" />}
                </div>
            )}

            <div className="home-grid">
                <section aria-labelledby="recent-title" className="min-w-0">
                    <div className="section-head">
                        <h2 id="recent-title">{t.home.recent}</h2>
                        <Link href="/dashboard/categories" className="link">{t.home.viewAll}</Link>
                    </div>
                    {loading ? <Skeletons rows={5} label={t.home.loadingCategories} /> : recentCategories.length === 0 ? (!failed && (
                        <div className="empty">
                            <h3>{t.home.emptyTitle}</h3>
                            <p>{t.home.emptyText}</p>
                            <Link href="/dashboard/categories" className="btn btn--primary">{t.home.addCategory}</Link>
                        </div>
                    )) : (
                        <div className="table-wrap">
                            <div className="table-scroll">
                                <table className="table table--stack" role="table" aria-label={t.home.recent}>
                                    <thead role="rowgroup">
                                        <tr role="row">
                                            <th role="columnheader" scope="col">{t.home.name}</th>
                                            <th role="columnheader" scope="col">{t.home.modules}</th>
                                            <th role="columnheader" scope="col">{t.home.state}</th>
                                        </tr>
                                    </thead>
                                    <tbody role="rowgroup">
                                        {recentCategories.map((cat) => (
                                            <tr key={cat.id} role="row">
                                                <td role="cell" data-label={t.home.name} className="table__main"><span className="table__title" dir="auto">{cat.name}</span></td>
                                                <td role="cell" data-label={t.home.modules} className="tabular-nums">{cat.subCategories?.length ?? 0}</td>
                                                <td role="cell" data-label={t.home.state}>
                                                    <StatusBadge label={cat.isActive !== false ? t.status.active : t.status.inactive} variant={cat.isActive !== false ? 'success' : 'secondary'} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </section>

                <section aria-labelledby="next-title" className="min-w-0">
                    <div className="section-head"><h2 id="next-title">{t.home.workOn}</h2></div>
                    <ul className="rows">
                        {actions.map((a) => (
                            <li key={a.href}>
                                <Link href={a.href} className="row">
                                    <span className="row__main">
                                        <span className="row__title">{a.title}</span>
                                        <span className="row__meta">{a.detail}</span>
                                    </span>
                                    <ArrowRight size={18} className="row__go icon-dir" aria-hidden />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </DashboardLayout>
    );
};

export default OverviewView;
