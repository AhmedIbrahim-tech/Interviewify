"use client";

import { t, arabicOr, formatDate, bidiSafe } from '@/i18n/ar/dashboard';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import DashboardLayout from '@/features/dashboard/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, Column, SortDirection } from '@/components/shared/DataTable';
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
import { fetchQuestions, removeQuestion, toggleQuestionStatus } from '@/store/slices/questionSlice';
import { fetchCategories, fetchSubCategories } from '@/store/slices/lookupSlice';
import { Question } from '@/types/question';
import { QUESTION_LEVELS, getQuestionLevelLabel, getQuestionLevelRank } from '@/constants/questionLevels';
import { notify } from '@/lib/notify';

type Status = 'all' | 'active' | 'draft';

const displayTitle = (q: Question) => bidiSafe(q.titleAr?.trim() || q.title);
const displayTitleDir = (q: Question) => (q.titleAr?.trim() ? 'rtl' : 'ltr');
const statusChip = (q: Question) => <StatusBadge label={q.isActive ? t.status.published : t.status.draft} variant={q.isActive ? 'success' : 'warning'} />;

const QuestionManagementPage = () => {
    const searchParams = useSearchParams();
    const dispatch = useAppDispatch();
    const { items: questions, loading, error } = useAppSelector(state => state.questions);
    const { categories, subCategories } = useAppSelector(state => state.lookups);

    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [editor, setEditor] = useState<{ question: Question | null } | null>(null);
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);
    const [filterLevel, setFilterLevel] = useState('');
    const [filterCategoryId, setFilterCategoryId] = useState('');
    const [filterSubCategoryId, setFilterSubCategoryId] = useState('');
    const [filterStatus, setFilterStatus] = useState<Status>('all');
    const [sortKey, setSortKey] = useState('createdAt');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [pageSize, setPageSize] = useState(10);

    useEffect(() => {
        dispatch(fetchQuestions());
        dispatch(fetchCategories());
    }, [dispatch]);

    // The editor shares the module lookup, so reload the filter's modules once it closes.
    const editorOpen = editor !== null;
    useEffect(() => {
        if (filterCategoryId && !editorOpen) {
            dispatch(fetchSubCategories(parseInt(filterCategoryId)));
        }
    }, [dispatch, filterCategoryId, editorOpen]);

    const columns: Column<Question>[] = [
        {
            header: t.questions.question,
            key: 'title',
            sortable: true,
            render: (q) => (
                <>
                    <span className="table__title"><span dir={displayTitleDir(q)}>{displayTitle(q)}</span></span>
                    <span className="table__meta">{q.categoryName} · {q.subCategoryName}</span>
                </>
            ),
        },
        { header: t.questions.level, key: 'level', sortable: true, render: (q) => <LevelBadge level={q.level} /> },
        { header: t.questions.created, key: 'createdAt', sortable: true, render: (q) => <span className="table__date">{formatDate(q.createdAt)}</span> },
        { header: t.questions.state, key: 'isActive', sortable: true, render: statusChip },
    ];

    const handleDelete = async (id: number) => {
        setConfirmState({ open: false, id: null });
        const resultAction = await dispatch(removeQuestion(id));
        if (removeQuestion.fulfilled.match(resultAction)) {
            notify.success(t.questions.deleted);
        } else {
            notify.error(arabicOr(resultAction.payload, t.questions.deleteFailed));
        }
    };

    const handleToggleStatus = useCallback(async (q: Question) => {
        const resultAction = await dispatch(toggleQuestionStatus(Number(q.id)));
        if (toggleQuestionStatus.fulfilled.match(resultAction)) {
            notify.success(q.isActive ? t.questions.nowDraft : t.questions.nowPublished);
        } else {
            notify.error(arabicOr(resultAction.payload, t.questions.toggleFailed));
        }
    }, [dispatch]);

    const filteredQuestions = useMemo(() => {
        const s = search.toLowerCase();
        const list = questions.filter(q => {
            const matchesSearch = q.title.toLowerCase().includes(s) ||
                (q.titleAr?.toLowerCase().includes(s) ?? false) ||
                q.categoryName?.toLowerCase().includes(s) ||
                q.subCategoryName?.toLowerCase().includes(s) ||
                getQuestionLevelLabel(q.level).toLowerCase().includes(s) ||
                String(q.level ?? '').toLowerCase().includes(s);
            if (!matchesSearch) return false;
            if (filterLevel !== '' && getQuestionLevelRank(q.level) !== getQuestionLevelRank(filterLevel)) return false;
            if (filterCategoryId !== '' && Number(q.categoryId) !== Number(filterCategoryId)) return false;
            if (filterSubCategoryId !== '' && Number(q.subCategoryId) !== Number(filterSubCategoryId)) return false;
            if (filterStatus === 'active' && !q.isActive) return false;
            if (filterStatus === 'draft' && q.isActive) return false;
            return true;
        });
        const mult = sortDirection === 'desc' ? -1 : 1;
        const value = (q: Question): number =>
            sortKey === 'level' ? getQuestionLevelRank(q.level)
                : sortKey === 'isActive' ? Number(q.isActive)
                    : new Date(q.createdAt).getTime();
        return list.sort((a, b) => mult * (sortKey === 'title'
            ? displayTitle(a).localeCompare(displayTitle(b), 'ar')
            : value(a) - value(b)));
    }, [questions, search, filterLevel, filterCategoryId, filterSubCategoryId, filterStatus, sortKey, sortDirection]);

    const filtered = Boolean(search || filterLevel || filterCategoryId || filterSubCategoryId || filterStatus !== 'all');
    const resetFilters = () => {
        setSearch('');
        setFilterLevel('');
        setFilterCategoryId('');
        setFilterSubCategoryId('');
        setFilterStatus('all');
    };

    const published = questions.filter(q => q.isActive).length;
    const statusTabs: { value: Status; label: string; count: number }[] = [
        { value: 'all', label: t.questions.all, count: questions.length },
        { value: 'active', label: t.questions.publishedTab, count: published },
        { value: 'draft', label: t.questions.drafts, count: questions.length - published },
    ];

    const empty = error ? null : filtered ? (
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
    const firstLoad = loading && questions.length === 0;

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

            {error && <LoadError message={arabicOr(error, t.questions.loadFailed)} onRetry={() => dispatch(fetchQuestions())} />}

            <div className="toolbar">
                <div className="segmented" role="group" aria-label={t.questions.statusLabel}>
                    {statusTabs.map((tab) => (
                        <button key={tab.value} type="button" aria-pressed={filterStatus === tab.value} onClick={() => setFilterStatus(tab.value)}>
                            {tab.label} <span className="tabular-nums">{tab.count}</span>
                        </button>
                    ))}
                </div>
                <div className="toolbar__end">
                    <ViewToggle value={viewMode} onChange={setViewMode} />
                </div>
            </div>

            <div className="toolbar">
                <SearchField value={search} onChange={setSearch} label={t.questions.search} />
            </div>
            <div className="filters">
                <CustomSelect
                    label={t.questions.level}
                    options={[{ value: '', label: t.questions.allLevels }, ...QUESTION_LEVELS]}
                    value={filterLevel}
                    onChange={(v) => setFilterLevel(String(v))}
                />
                <CustomSelect
                    label={t.questions.category}
                    options={[{ value: '', label: t.questions.allCategories }, ...categories.map((o) => ({ ...o, label: bidiSafe(o.label) }))]}
                    value={filterCategoryId}
                    onChange={(v) => { setFilterCategoryId(String(v)); setFilterSubCategoryId(''); }}
                />
                <CustomSelect
                    label={t.questions.module}
                    options={[{ value: '', label: t.questions.allModules }, ...(filterCategoryId ? subCategories.map((o) => ({ ...o, label: bidiSafe(o.label) })) : [])]}
                    value={filterSubCategoryId}
                    onChange={(v) => setFilterSubCategoryId(String(v))}
                    disabled={!filterCategoryId}
                />
                {filtered && (
                    <button type="button" className="btn" onClick={resetFilters}>
                        <X size={16} aria-hidden />
                        {t.questions.reset}
                    </button>
                )}
            </div>

            <p className="summary" role="status">{firstLoad ? '' : t.questions.shown(filteredQuestions.length, questions.length)}</p>

            {viewMode === 'grid' ? (
                <DataGrid
                    data={filteredQuestions}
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
                    data={filteredQuestions}
                    columns={columns}
                    loading={firstLoad}
                    empty={empty}
                    pageSize={pageSize}
                    onPageSizeChange={setPageSize}
                    sortKey={sortKey}
                    sortDirection={sortDirection}
                    onSort={(key, direction) => { setSortKey(key); setSortDirection(direction); }}
                    {...actions}
                />
            )}

            {editor && <QuestionEditor question={editor.question} onClose={() => setEditor(null)} />}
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
