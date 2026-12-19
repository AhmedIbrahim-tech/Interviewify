import { X } from 'lucide-react';
import { ViewToggle } from '@/shared/components/DataGrid';
import { CustomSelect } from '@/shared/components/CustomSelect';
import { SearchField } from '@/shared/components/SearchField';
import { QUESTION_LEVELS, QUESTION_LEVEL_VALUES } from '@/shared/constants/questionLevels';
import { t, bidiSafe } from '@/i18n/ar/dashboard';
import type { QuestionListState } from '@/modules/dashboard/questions/hooks/useQuestionList';

export function QuestionFilters({ list: state }: { list: QuestionListState }) {
    const {
        isAdmin, status, statusCounts, setQuery, viewMode, setViewMode, draft, setDraft,
        level, categoryId, subCategoryId, categories, subCategories, filtered, resetFilters, list,
    } = state;

    const statusTabs = [
        { value: undefined, label: t.questions.all, count: statusCounts.data?.total },
        { value: 'published', label: t.questions.publishedTab, count: statusCounts.data?.published },
        { value: 'draft', label: t.questions.drafts, count: statusCounts.data?.drafts },
    ];

    return (
        <>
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
                    placeholder={t.questions.selectCategoryFirst}
                    options={categoryId ? [{ value: '', label: t.questions.allModules }, ...subCategories.map((o) => ({ ...o, label: bidiSafe(o.label) }))] : []}
                    value={categoryId ? String(subCategoryId ?? '') : ''}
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
        </>
    );
}
