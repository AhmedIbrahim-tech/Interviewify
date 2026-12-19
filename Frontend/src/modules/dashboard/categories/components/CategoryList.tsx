import { DataTable, type Column } from '@/shared/components/DataTable';
import { DataGrid } from '@/shared/components/DataGrid';
import { t } from '@/i18n/ar/dashboard';
import type { Category, SubCategory } from '@/shared/types/category';
import { activeChip, moduleCount } from '@/modules/dashboard/categories/components/categoryDisplay';
import type { CategoryListState } from '@/modules/dashboard/categories/hooks/useCategoryList';
import type { CategoryFormsState } from '@/modules/dashboard/categories/hooks/useCategoryForms';
import type { CategoryActionsState } from '@/modules/dashboard/categories/hooks/useCategoryActions';

interface CategoryListProps {
    list: CategoryListState;
    forms: CategoryFormsState;
    actions: CategoryActionsState;
}

export function CategoryList({ list: state, forms, actions }: CategoryListProps) {
    const {
        isCategories, search, filtered, clearFilters, paging, sorting, categories, subCategories,
        categoryList, moduleList, categorySort, moduleSort, viewMode, showModules,
    } = state;
    const { openCategoryForm, openModuleForm } = forms;
    const { setViewingCategory, setViewingSubCategory, setConfirmState } = actions;

    const categoryColumns: Column<Category>[] = [
        { header: t.categories.category, key: 'Name', sortable: true, render: (cat) => <span className="table__title" dir="auto">{cat.name}</span> },
        { header: t.categories.modules, key: 'subCategories', render: (cat) => <span className="table__date">{moduleCount(cat)}</span> },
        { header: t.categories.state, key: 'status', render: activeChip },
    ];
    const moduleColumns: Column<SubCategory>[] = [
        { header: t.categories.module, key: 'Name', sortable: true, render: (sub) => <span className="table__title" dir="auto">{sub.name}</span> },
        { header: t.categories.category, key: 'Category', sortable: true, render: (sub) => <span dir="auto">{sub.categoryName || '—'}</span> },
    ];

    const emptyState = (noMatch: string, title: string, hint: string, addLabel: string, hasError: boolean, create: () => void) =>
        hasError ? null : filtered ? (
            <div className="empty">
                <h2>{noMatch}</h2>
                <button type="button" className="btn" onClick={clearFilters}>{t.categories.clearFilters}</button>
            </div>
        ) : (
            <div className="empty">
                <h2>{title}</h2>
                <p>{hint}</p>
                <button type="button" className="btn btn--primary" onClick={create}>{addLabel}</button>
            </div>
        );

    const categoryProps = {
        data: categories,
        paging,
        loading: categoryList.loading && !categoryList.data,
        empty: emptyState(search ? t.categories.noMatchCategories(search) : t.categories.noMatchFilters,
            t.categories.noCategoriesTitle, t.categories.noCategoriesText, t.categories.addCategory, Boolean(categoryList.error), () => openCategoryForm()),
        itemName: (cat: Category) => cat.name,
        onView: setViewingCategory,
        onEdit: openCategoryForm,
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id), type: 'category' }),
    };
    const moduleProps = {
        data: subCategories,
        paging,
        loading: moduleList.loading && !moduleList.data,
        empty: emptyState(search ? t.categories.noMatchModules(search) : t.categories.noMatchFilters,
            t.categories.noModulesTitle, t.categories.noModulesText, t.categories.addModule, Boolean(moduleList.error), () => openModuleForm()),
        itemName: (sub: SubCategory) => sub.name,
        onView: setViewingSubCategory,
        onEdit: openModuleForm,
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id), type: 'module' }),
    };

    if (isCategories) {
        if (viewMode === 'grid') {
            return (
                <DataGrid
                    {...categoryProps}
                    renderItem={(cat) => (
                        <>
                            <h2 dir="auto">{cat.name}</h2>
                            {cat.description && <p dir="auto">{cat.description}</p>}
                            {activeChip(cat)}
                            <button type="button" className="btn btn--sm mt-auto" onClick={() => showModules(cat)} aria-label={t.categories.showModulesOf(moduleCount(cat), cat.name)}>
                                {t.categories.showModules(moduleCount(cat))}
                            </button>
                        </>
                    )}
                />
            );
        }
        return (
            <DataTable {...categoryProps} {...sorting(categorySort)} label={t.categories.categoriesTab} columns={categoryColumns} />
        );
    }
    if (viewMode === 'grid') {
        return (
            <DataGrid
                {...moduleProps}
                renderItem={(sub) => (
                    <>
                        <h2 dir="auto">{sub.name}</h2>
                        <p dir="auto">{sub.categoryName || '—'}</p>
                    </>
                )}
            />
        );
    }
    return (
        <DataTable {...moduleProps} {...sorting(moduleSort)} label={t.categories.modulesTab} columns={moduleColumns} />
    );
}
