import { ViewToggle } from '@/shared/components/DataGrid';
import { CustomSelect } from '@/shared/components/CustomSelect';
import { SearchField } from '@/shared/components/SearchField';
import { t, bidiSafe } from '@/i18n/ar/dashboard';
import type { CategoryListState } from '@/modules/dashboard/categories/hooks/useCategoryList';

export function CategoryToolbar({ list }: { list: CategoryListState }) {
    const { isCategories, switchTab, totals, viewMode, setViewMode, draft, setDraft, state, setQuery, categoryOptions, categoryId } = list;
    return (
        <>
            <div className="toolbar">
                <div className="segmented" role="group" aria-label={t.categories.listLabel}>
                    <button type="button" aria-pressed={isCategories} onClick={() => switchTab('categories')}>
                        {t.categories.categoriesTab} <span className="tabular-nums">{totals.data?.categories}</span>
                    </button>
                    <button type="button" aria-pressed={!isCategories} onClick={() => switchTab('modules')}>
                        {t.categories.modulesTab} <span className="tabular-nums">{totals.data?.modules}</span>
                    </button>
                </div>
                <div className="toolbar__end">
                    <ViewToggle value={viewMode} onChange={setViewMode} />
                </div>
            </div>
            <div className="toolbar">
                <SearchField value={draft} onChange={setDraft} label={isCategories ? t.categories.searchCategories : t.categories.searchModules} />
            </div>
            <div className="filters">
                {isCategories ? (
                    <CustomSelect
                        label={t.categories.state}
                        options={[{ value: '', label: t.categories.allStates }, { value: 'active', label: t.status.active }, { value: 'inactive', label: t.status.inactive }]}
                        value={state ?? ''}
                        onChange={(value) => setQuery({ status: value })}
                    />
                ) : (
                    <CustomSelect
                        label={t.categories.category}
                        options={[{ value: '', label: t.categories.allCategories }, ...categoryOptions.map((o) => ({ ...o, label: bidiSafe(o.label) }))]}
                        value={String(categoryId ?? '')}
                        onChange={(value) => setQuery({ category: value })}
                    />
                )}
            </div>
        </>
    );
}
