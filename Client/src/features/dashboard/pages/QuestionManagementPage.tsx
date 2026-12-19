"use client";

import { t, formatDate, bidiSafe } from '@/i18n/ar/dashboard';
import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import DashboardLayout from '@/features/dashboard/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, Column } from '@/components/shared/DataTable';
import { DataGrid, ViewToggle, type ViewMode } from '@/components/shared/DataGrid';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { CustomSelect } from '@/components/shared/CustomSelect';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { QuestionViewModal } from '@/features/dashboard/components/QuestionViewModal';
import { QuestionEditor } from '@/features/dashboard/components/QuestionEditor';
import { SearchField } from '@/features/dashboard/components/SearchField';
import { LoadError } from '@/features/dashboard/components/states';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchCategories, fetchSubCategories } from '@/store/slices/lookupSlice';
import { questionService } from '@/services/questionService';
import { unwrap } from '@/lib/apiError';
import { attempt } from '@/lib/attempt';
import { readInt, readOption, readPage, readPageSize, readSort } from '@/lib/listQuery';
import { useQuery } from '@/lib/useQuery';
import { usePageInRange, useSearchBox, useUrlQuery } from '@/lib/useUrlQuery';
import { Question, QuestionListItem, QuestionsQuery } from '@/types/question';
import { QUESTION_LEVELS, QUESTION_LEVEL_VALUES } from '@/constants/questionLevels';

const STATUSES = ['published', 'draft'] as const;
const SORTS = ['CreatedAt', 'Title', 'Level', 'Status'] as const;

const displayTitle = (q: Question) => bidiSafe(q.titleAr?.trim() || q.title);
const displayTitleDir = (q: Question) => (q.titleAr?.trim() ? 'rtl' : 'ltr');
const toRow = (item: QuestionListItem): Question => ({ ...item, answer: '' });
const statusChip = (q: Question) => <StatusBadge label={q.isActive ? t.status.published : t.status.draft} variant={q.isActive ? 'success' : 'warning'} />;

const QuestionManagementPage = () => {
    const dispatch = useAppDispatch();
    const isAdmin = useAppSelector((state) => state.auth.user?.role === 'Admin');
    const { categories, subCategories } = useAppSelector(state => state.lookups);
    const { params, setQuery } = useUrlQuery();
    const { draft, setDraft, search } = useSearchBox();
    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [editor, setEditor] = useState<{ question: Question | null } | null>(null);
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);

    const status = isAdmin ? readOption(params, 'status', STATUSES) : undefined;
    const level = readInt(params, 'level', 0, 3);
    const categoryId = readInt(params, 'categoryId');
    const subCategoryId = readInt(params, 'subCategoryId');
    const sort = readSort(params, SORTS, 'CreatedAt', 'desc');
    const page = readPage(params);
    const pageSize = readPageSize(params);
    const query: QuestionsQuery = {
        search: search || undefined, level, categoryId, subCategoryId,
        isActive: status && status === 'published',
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
    const editorOpen = editor !== null;
    useEffect(() => {
        if (categoryId && !editorOpen) {
            dispatch(fetchSubCategories(categoryId));
        }
    }, [dispatch, categoryId, editorOpen]);

    const columns: Column<Question>[] = [
        {
            header: t.questions.question,
            key: 'Title',
            sortable: true,
            render: (q) => (
                <>
                    <span className="table__title"><span dir={displayTitleDir(q)}>{displayTitle(q)}</span></span>
                    <span className="table__meta">{q.categoryName} · {q.subCategoryName}</span>
                </>
            ),
        },
        { header: t.questions.level, key: 'Level', sortable: true, render: (q) => <LevelBadge level={q.level} /> },
        { header: t.questions.created, key: 'CreatedAt', sortable: true, render: (q) => <span className="table__date">{formatDate(q.createdAt)}</span> },
        { header: t.questions.state, key: 'Status', sortable: true, render: statusChip },
    ];

    const handleDelete = async (id: number) => {
        setConfirmState({ open: false, id: null });
        if (await attempt(unwrap(questionService.remove(id)), t.questions.deleted, t.questions.deleteFailed)) refresh();
    };

    const handleToggleStatus = async (q: Question) => {
        const success = q.isActive ? t.questions.nowDraft : t.questions.nowPublished;
        if (await attempt(unwrap(questionService.toggleStatus(Number(q.id))), success, t.questions.toggleFailed)) refresh();
    };

    const filtered = Boolean(search || level !== undefined || categoryId || subCategoryId || status);
    const resetFilters = () => {
        setDraft('');
        setQuery({ q: null, level: null, categoryId: null, subCategoryId: null, status: null });
    };

    const statusTabs = [
        { value: undefined, label: t.questions.all, count: statusCounts.data?.total },
        { value: 'published', label: t.questions.publishedTab, count: statusCounts.data?.published },
        { value: 'draft', label: t.questions.drafts, count: statusCounts.data?.drafts },
    ];

    const empty = list.error ? null : filtered ? (
        <div className="empty">
            <h2>{t.questions.noMatchTitle}</h2>
            <p>{t.questions.noMatchText}</p>
            <button type="button" className="btn" onClick={resetFilters}>{t.questions.reset}</button>
        </div>
    ) : (
        <div className="empty">
            <h2>{t.questions.emptyTitle}</h2>
            <p>{t.questions.emptyText}</p>
            <button type="button" className="btn btn--primary" onClick={() => setEditor({ question: null })}>{t.questions.add}</button>
        </div>
    );

    const actions = {
        itemName: displayTitle,
        onView: setViewingQuestion,
        onEdit: (q: Question) => setEditor({ question: q }),
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id) }),
        onToggleStatus: handleToggleStatus,
        isPublished: (q: Question) => q.isActive,
        openHref: (q: Question) => `/question/${q.id}`,
    };
    const firstLoad = list.loading && !list.data;
    const paging = {
        page,
        pageSize,
        total: list.data?.totalCount ?? 0,
        onPage: (next: number) => setQuery({ page: next }),
        onPageSize: (size: number) => setQuery({ size }),
    };

    return (
        <DashboardLayout>
            <PageHeader
                title={t.questions.title}
                subtitle={t.questions.subtitle}
                action={
                    <button type="button" className="btn btn--primary" onClick={() => setEditor({ question: null })}>
                        <Plus size={18} aria-hidden />
                        {t.questions.add}
                    </button>
                }
            />

            {list.error && <LoadError message={list.error.message} onRetry={list.reload} />}

            <div className="toolbar">
                {isAdmin && (
                    <div className="segmented" role="group" aria-label={t.questions.statusLabel}>
                        {statusTabs.map((tab) => (
                            <button key={tab.label} type="button" aria-pressed={status === tab.value} onClick={() => setQuery({ status: tab.value })}>
                                {tab.label} <span className="tabular-nums">{tab.count}</span>
                            </button>
                        ))}
                    </div>
                )}
                <div className="toolbar__end">
                    <ViewToggle value={viewMode} onChange={setViewMode} />
                </div>
            </div>

            <div className="toolbar">
                <SearchField value={draft} onChange={setDraft} label={t.questions.search} />
            </div>
            <div className="filters">
                <CustomSelect
                    label={t.questions.level}
                    options={[{ value: '', label: t.questions.allLevels }, ...QUESTION_LEVELS.map((o) => ({ value: String(QUESTION_LEVEL_VALUES[o.value]), label: o.label }))]}
                    value={String(level ?? '')}
                    onChange={(value) => setQuery({ level: value })}
                />
                <CustomSelect
                    label={t.questions.category}
                    options={[{ value: '', label: t.questions.allCategories }, ...categories.map((o) => ({ ...o, label: bidiSafe(o.label) }))]}
                    value={String(categoryId ?? '')}
                    onChange={(value) => setQuery({ categoryId: value, subCategoryId: null })}
                />
                <CustomSelect
                    label={t.questions.module}
                    options={[{ value: '', label: t.questions.allModules }, ...(categoryId ? subCategories.map((o) => ({ ...o, label: bidiSafe(o.label) })) : [])]}
                    value={String(subCategoryId ?? '')}
                    onChange={(value) => setQuery({ subCategoryId: value })}
                    disabled={!categoryId}
                />
                {filtered && (
                    <button type="button" className="btn" onClick={resetFilters}>
                        <X size={16} aria-hidden />
                        {t.questions.reset}
                    </button>
                )}
            </div>

            <p className="summary" role="status">{list.data ? t.questions.found(list.data.totalCount) : ''}</p>

            {viewMode === 'grid' ? (
                <DataGrid
                    data={questions}
                    paging={paging}
                    loading={firstLoad}
                    empty={empty}
                    {...actions}
                    renderItem={(q) => (
                        <>
                            <h2 className="w-full" dir={displayTitleDir(q)}>{displayTitle(q)}</h2>
                            <p>{q.categoryName} · {q.subCategoryName}</p>
                            <div className="tags">
                                {statusChip(q)}
                                <LevelBadge level={q.level} />
                                <span className="hint">{formatDate(q.createdAt)}</span>
                            </div>
                        </>
                    )}
                />
            ) : (
                <DataTable
                    label={t.questions.title}
                    data={questions}
                    paging={paging}
                    columns={columns}
                    loading={firstLoad}
                    empty={empty}
                    sortKey={sort.sortBy}
                    sortDirection={sort.direction}
                    onSort={(key, direction) => setQuery({ sort: key, dir: direction })}
                    {...actions}
                />
            )}

            {editor && <QuestionEditor question={editor.question} onClose={() => setEditor(null)} onSaved={refresh} />}
            {viewingQuestion && <QuestionViewModal question={viewingQuestion} onClose={() => setViewingQuestion(null)} />}

            <ConfirmModal
                isOpen={confirmState.open}
                onClose={() => setConfirmState({ open: false, id: null })}
                onConfirm={() => confirmState.id !== null && handleDelete(confirmState.id)}
                title={t.questions.deleteTitle}
                message={t.questions.deleteText}
                confirmText={t.questions.deleteTitle}
                cancelText={t.common.cancel}
            />
        </DashboardLayout>
    );
};

export default QuestionManagementPage;
