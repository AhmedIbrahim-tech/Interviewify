"use client";

import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import DashboardLayout from '@/features/dashboard/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, Column } from '@/components/shared/DataTable';
import { DataGrid, ViewToggle, type ViewMode } from '@/components/shared/DataGrid';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LookupSelect } from '@/components/shared/LookupSelect';
import { Dialog } from '@/components/ui/Dialog';
import { SearchField } from '@/features/dashboard/components/SearchField';
import { LoadError } from '@/features/dashboard/components/states';
import { CustomSelect } from '@/components/shared/CustomSelect';
import { FieldError, invalidProps } from '@/components/shared/FieldError';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchCategories as fetchCategoriesLookup } from '@/store/slices/lookupSlice';
import { categoryService } from '@/services/categoryService';
import { subCategoryService } from '@/services/subCategoryService';
import { toApiError, unwrap } from '@/lib/apiError';
import { attempt } from '@/lib/attempt';
import { categoryUpdate, moduleUpdate, toCategoryForm, type CategoryForm } from '@/lib/formPayloads';
import { readInt, readOption, readPage, readPageSize, readSort } from '@/lib/listQuery';
import { notify } from '@/lib/notify';
import { useQuery } from '@/lib/useQuery';
import { usePageInRange, useSearchBox, useUrlQuery } from '@/lib/useUrlQuery';
import { arabicValidity } from '@/features/dashboard/components/validity';
import { t, bidiSafe } from '@/i18n/ar/dashboard';
import { CategoriesQuery, Category, ModulesQuery, SubCategory } from '@/types/category';

const CATEGORY_SORTS = ['DisplayOrder', 'Name', 'Id'] as const;
const MODULE_SORTS = ['DisplayOrder', 'Name', 'Category'] as const;
const STATES = ['active', 'inactive'] as const;
const emptyCategory: CategoryForm = { name: '', description: '', isActive: true };

const activeChip = (cat: Category) => (
    <StatusBadge label={cat.isActive !== false ? t.status.active : t.status.inactive} variant={cat.isActive !== false ? 'success' : 'secondary'} />
);
const moduleCount = (cat: Category) => t.counts.modules(cat.subCategories?.length ?? 0);

const CategoryManagementPage = () => {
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

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [editingSubCategory, setEditingSubCategory] = useState<SubCategory | null>(null);
    const [formData, setFormData] = useState<CategoryForm>(emptyCategory);
    const [subFormData, setSubFormData] = useState({ name: '', categoryId: '' });
    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null; type: 'category' | 'module' }>({ open: false, id: null, type: 'category' });
    const [viewingCategory, setViewingCategory] = useState<Category | null>(null);
    const [viewingSubCategory, setViewingSubCategory] = useState<SubCategory | null>(null);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [fields, setFields] = useState<Record<string, string>>({});

    useEffect(() => {
        dispatch(fetchCategoriesLookup());
    }, [dispatch]);

    /** After any change: the list, the tab counts and the category pickers. */
    const refresh = () => {
        list.reload();
        totals.reload();
        dispatch(fetchCategoriesLookup());
    };
    const fail = (failure: unknown, fallback: string) => {
        const { message, fieldErrors } = toApiError(failure, fallback);
        setFormError(message);
        setFields(fieldErrors);
    };
    const clearFailure = () => { setFormError(''); setFields({}); };

    const handleDelete = async () => {
        const { id, type } = confirmState;
        if (id === null) return;
        setConfirmState({ ...confirmState, open: false });
        const removed = await attempt(
            unwrap(type === 'category' ? categoryService.remove(id) : subCategoryService.remove(id)),
            type === 'category' ? t.categories.categoryDeleted : t.categories.moduleDeleted,
            t.categories.deleteFailed,
        );
        if (removed) refresh();
    };

    const showCategoryForm = (record: Category | null) => {
        setEditingCategory(record);
        setFormData(record ? toCategoryForm(record) : emptyCategory);
        clearFailure();
        setIsModalOpen(true);
    };
    const showModuleForm = (record: SubCategory | null) => {
        setEditingSubCategory(record);
        setSubFormData(record
            ? { name: record.name, categoryId: String(record.categoryId) }
            : { name: '', categoryId: String(categoryId ?? categoryOptions[0]?.value ?? '') });
        clearFailure();
        setIsSubModalOpen(true);
    };

    // Editing starts from the record as it is now, so its version is current.
    const openCategoryForm = async (cat: Category | null = null) => {
        if (!cat) return showCategoryForm(null);
        try {
            showCategoryForm(await unwrap(categoryService.getById(Number(cat.id)), t.categories.loadFailed));
        } catch (failure) {
            notify.error(toApiError(failure, t.categories.loadFailed).message);
        }
    };
    const openModuleForm = async (sub: SubCategory | null = null) => {
        if (!sub) return showModuleForm(null);
        try {
            showModuleForm(await unwrap(subCategoryService.getById(Number(sub.id)), t.categories.modulesLoadFailed));
        } catch (failure) {
            notify.error(toApiError(failure, t.categories.modulesLoadFailed).message);
        }
    };

    const save = async (change: () => Promise<unknown>, success: string, fallback: string, close: () => void) => {
        clearFailure();
        setSaving(true);
        try {
            await change();
            notify.success(success);
            close();
            refresh();
        } catch (failure) {
            fail(failure, fallback);
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        save(
            () => unwrap(editingCategory
                ? categoryService.update(Number(editingCategory.id), categoryUpdate(formData, editingCategory))
                : categoryService.create({ ...formData, description: formData.description || undefined }), t.categories.categorySaveFailed),
            editingCategory ? t.categories.categoryUpdated : t.categories.categoryCreated,
            t.categories.categorySaveFailed,
            () => setIsModalOpen(false),
        );
    };

    const handleSubSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!subFormData.categoryId) {
            setFormError(t.categories.chooseParent);
            return;
        }
        save(
            () => unwrap(editingSubCategory
                ? subCategoryService.update(Number(editingSubCategory.id), moduleUpdate(subFormData.name, editingSubCategory))
                : subCategoryService.create({ name: subFormData.name, categoryId: Number(subFormData.categoryId) }), t.categories.moduleSaveFailed),
            editingSubCategory ? t.categories.moduleUpdated : t.categories.moduleCreated,
            t.categories.moduleSaveFailed,
            () => setIsSubModalOpen(false),
        );
    };

    const switchTab = (next: 'categories' | 'modules', category?: string | number) =>
        setQuery({ tab: next === 'modules' ? next : null, category, q: null, status: null, sort: null, dir: null });
    const showModules = (cat: Category) => switchTab('modules', cat.id);
    const filtered = Boolean(search || (isCategories ? state : categoryId));
    const clearFilters = () => { setDraft(''); setQuery({ q: null, status: null, category: null }); };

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

    return (
        <DashboardLayout>
            <PageHeader
                title={t.categories.title}
                subtitle={t.categories.subtitle}
                action={
                    <button type="button" className="btn btn--primary" onClick={() => isCategories ? openCategoryForm() : openModuleForm()}>
                        <Plus size={18} aria-hidden />
                        {isCategories ? t.categories.addCategory : t.categories.addModule}
                    </button>
                }
            />

            {list.error && <LoadError message={list.error.message} onRetry={list.reload} />}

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

            {isCategories ? (
                viewMode === 'grid' ? (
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
                ) : (
                    <DataTable {...categoryProps} {...sorting(categorySort)} label={t.categories.categoriesTab} columns={categoryColumns} />
                )
            ) : viewMode === 'grid' ? (
                <DataGrid
                    {...moduleProps}
                    renderItem={(sub) => (
                        <>
                            <h2 dir="auto">{sub.name}</h2>
                            <p dir="auto">{sub.categoryName || '—'}</p>
                        </>
                    )}
                />
            ) : (
                <DataTable {...moduleProps} {...sorting(moduleSort)} label={t.categories.modulesTab} columns={moduleColumns} />
            )}

            <Dialog
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                variant="drawer"
                title={editingCategory ? t.categories.editCategory : t.categories.newCategory}
                description={t.categories.categoryHelp}
            >
                <form className="dialog__form" onSubmit={handleSubmit}>
                    <div className="dialog__body">
                        <div className="field">
                            <label className="label" htmlFor="category-name">{t.categories.categoryName}</label>
                            <input id="category-name" className="input" required {...arabicValidity} dir="auto" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={t.categories.categoryNamePlaceholder} {...invalidProps(fields.name, 'category-name')} />
                            <FieldError field="category-name" message={fields.name} />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="category-description">{t.categories.description} <small>{t.common.optional}</small></label>
                            <textarea id="category-description" className="textarea" dir="auto" rows={4} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder={t.categories.descriptionPlaceholder} {...invalidProps(fields.description, 'category-description')} />
                            <FieldError field="category-description" message={fields.description} />
                        </div>
                        <label className="switch">
                            <input type="checkbox" role="switch" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />
                            <span className="font-extrabold">{t.categories.activeSwitch}</span>
                        </label>
                        {editingCategory && (
                            <div className="field">
                                <span className="label">{t.categories.modules} ({editingCategory.subCategories?.length ?? 0})</span>
                                <div className="tags">
                                    {editingCategory.subCategories?.map((s) => <span key={s.id} className="chip" dir="auto">{s.name}</span>)}
                                    {!editingCategory.subCategories?.length && <span className="hint">{t.categories.noModulesYet}</span>}
                                </div>
                            </div>
                        )}
                        {formError && <p className="alert" role="alert">{formError}</p>}
                    </div>
                    <div className="dialog__foot">
                        <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>{t.common.cancel}</button>
                        <button type="submit" className="btn btn--primary" disabled={saving}>
                            {saving ? t.common.saving : editingCategory ? t.categories.saveCategory : t.categories.createCategory}
                        </button>
                    </div>
                </form>
            </Dialog>

            <Dialog
                open={isSubModalOpen}
                onClose={() => setIsSubModalOpen(false)}
                variant="drawer"
                title={editingSubCategory ? t.categories.editModule : t.categories.newModule}
                description={t.categories.moduleHelp}
            >
                <form className="dialog__form" onSubmit={handleSubSubmit}>
                    <div className="dialog__body">
                        <LookupSelect
                            type="categories"
                            label={t.categories.parent}
                            value={subFormData.categoryId}
                            onChange={(val) => setSubFormData({ ...subFormData, categoryId: val.toString() })}
                            disabled={!!editingSubCategory}
                            placeholder={t.categories.selectCategory}
                        />
                        <FieldError field="module-category" message={fields.categoryId} />
                        <div className="field">
                            <label className="label" htmlFor="module-name">{t.categories.moduleName}</label>
                            <input id="module-name" className="input" required {...arabicValidity} dir="auto" value={subFormData.name} onChange={(e) => setSubFormData({ ...subFormData, name: e.target.value })} placeholder={t.categories.moduleNamePlaceholder} {...invalidProps(fields.name, 'module-name')} />
                            <FieldError field="module-name" message={fields.name} />
                        </div>
                        {formError && <p className="alert" role="alert">{formError}</p>}
                    </div>
                    <div className="dialog__foot">
                        <button type="button" className="btn" onClick={() => setIsSubModalOpen(false)}>{t.common.cancel}</button>
                        <button type="submit" className="btn btn--primary" disabled={saving}>
                            {saving ? t.common.saving : editingSubCategory ? t.categories.saveModule : t.categories.createModule}
                        </button>
                    </div>
                </form>
            </Dialog>

            <ConfirmModal
                isOpen={confirmState.open}
                onClose={() => setConfirmState({ ...confirmState, open: false })}
                onConfirm={handleDelete}
                title={confirmState.type === 'category' ? t.categories.deleteCategory : t.categories.deleteModule}
                message={confirmState.type === 'category' ? t.categories.confirmDeleteCategory : t.categories.confirmDeleteModule}
                confirmText={confirmState.type === 'category' ? t.categories.deleteCategory : t.categories.deleteModule}
                cancelText={t.common.cancel}
            />

            <Dialog open={viewingCategory !== null} onClose={() => setViewingCategory(null)} title={<span dir="auto">{viewingCategory?.name}</span>}>
                <div className="dialog__body">
                    {viewingCategory && <div>{activeChip(viewingCategory)}</div>}
                    <p dir="auto">{viewingCategory?.description || t.categories.noDescription}</p>
                    <div className="field">
                        <span className="label">{t.categories.modules} ({viewingCategory?.subCategories?.length ?? 0})</span>
                        <div className="tags">
                            {viewingCategory?.subCategories?.map((s) => <span key={s.id} className="chip" dir="auto">{s.name}</span>)}
                            {!viewingCategory?.subCategories?.length && <span className="hint">{t.categories.noModulesYet}</span>}
                        </div>
                    </div>
                </div>
                <div className="dialog__foot">
                    <button type="button" className="btn" onClick={() => setViewingCategory(null)}>{t.common.close}</button>
                </div>
            </Dialog>

            <Dialog open={viewingSubCategory !== null} onClose={() => setViewingSubCategory(null)} title={<span dir="auto">{viewingSubCategory?.name}</span>}>
                <div className="dialog__body">
                    <dl className="facts">
                        <dt>{t.categories.category}</dt>
                        <dd dir="auto">{viewingSubCategory?.categoryName || '—'}</dd>
                    </dl>
                </div>
                <div className="dialog__foot">
                    <button type="button" className="btn" onClick={() => setViewingSubCategory(null)}>{t.common.close}</button>
                </div>
            </Dialog>
        </DashboardLayout>
    );
};

export default CategoryManagementPage;
