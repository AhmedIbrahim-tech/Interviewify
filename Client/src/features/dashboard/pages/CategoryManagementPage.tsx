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
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchCategories, addCategory, editCategory, removeCategory } from '@/store/slices/categorySlice';
import { fetchSubCategories, addSubCategory, editSubCategory, removeSubCategory } from '@/store/slices/subCategorySlice';
import { fetchCategories as fetchCategoriesLookup } from '@/store/slices/lookupSlice';
import { notify } from '@/lib/notify';
import { arabicValidity } from '@/features/dashboard/components/validity';
import { t, arabicOr } from '@/i18n/ar/dashboard';
import { Category, SubCategory } from '@/types/category';

const activeChip = (cat: Category) => (
    <StatusBadge label={cat.isActive !== false ? t.status.active : t.status.inactive} variant={cat.isActive !== false ? 'success' : 'secondary'} />
);
const moduleCount = (cat: Category) => t.counts.modules(cat.subCategories?.length ?? 0);

const CategoryManagementPage = () => {
    const dispatch = useAppDispatch();
    const { items: categories, loading, error } = useAppSelector(state => state.categories);
    const { items: subCategories, loading: subLoading, error: subError } = useAppSelector(state => state.subCategories);

    const [tab, setTab] = useState<'categories' | 'modules'>('categories');
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [editingSubCategory, setEditingSubCategory] = useState<SubCategory | null>(null);
    const [formData, setFormData] = useState({ name: '', description: '', isActive: true });
    const [subFormData, setSubFormData] = useState({ name: '', categoryId: '' });
    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null; type: 'category' | 'module' }>({ open: false, id: null, type: 'category' });
    const [viewingCategory, setViewingCategory] = useState<Category | null>(null);
    const [viewingSubCategory, setViewingSubCategory] = useState<SubCategory | null>(null);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    useEffect(() => {
        dispatch(fetchCategories());
        dispatch(fetchSubCategories());
        dispatch(fetchCategoriesLookup());
    }, [dispatch]);

    const isCategories = tab === 'categories';

    const fail = (message: string) => {
        setFormError(message);
        notify.error(message);
    };

    const handleDelete = async () => {
        const { id, type } = confirmState;
        if (id === null) return;
        setConfirmState({ ...confirmState, open: false });
        const resultAction = type === 'category'
            ? await dispatch(removeCategory(id))
            : await dispatch(removeSubCategory(id));
        if (removeCategory.fulfilled.match(resultAction) || removeSubCategory.fulfilled.match(resultAction)) {
            notify.success(type === 'category' ? t.categories.categoryDeleted : t.categories.moduleDeleted);
        } else {
            notify.error(arabicOr(resultAction.payload, t.categories.deleteFailed));
        }
    };

    const openCategoryForm = (cat: Category | null = null) => {
        setEditingCategory(cat);
        setFormData(cat
            ? { name: cat.name, description: cat.description ?? '', isActive: cat.isActive !== false }
            : { name: '', description: '', isActive: true });
        setFormError('');
        setIsModalOpen(true);
    };

    const openModuleForm = (sub: SubCategory | null = null) => {
        setEditingSubCategory(sub);
        setSubFormData(sub
            ? { name: sub.name, categoryId: sub.categoryId.toString() }
            : { name: '', categoryId: categories[0]?.id?.toString() || '' });
        setFormError('');
        setIsSubModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);
        const payload = {
            name: formData.name,
            description: formData.description || null,
            isActive: formData.isActive,
            displayOrder: editingCategory?.displayOrder ?? 0,
        };
        const resultAction = editingCategory
            ? await dispatch(editCategory({ id: Number(editingCategory.id), data: payload }))
            : await dispatch(addCategory(payload));
        setSaving(false);

        if (addCategory.fulfilled.match(resultAction) || editCategory.fulfilled.match(resultAction)) {
            notify.success(editingCategory ? t.categories.categoryUpdated : t.categories.categoryCreated);
            setIsModalOpen(false);
        } else {
            fail(arabicOr(resultAction.payload, t.categories.categorySaveFailed));
        }
    };

    const handleSubSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subFormData.categoryId) {
            setFormError(t.categories.chooseParent);
            return;
        }
        setFormError('');
        setSaving(true);
        const resultAction = editingSubCategory
            ? await dispatch(editSubCategory({
                id: Number(editingSubCategory.id),
                data: { name: subFormData.name, displayOrder: editingSubCategory.displayOrder ?? 0 },
            }))
            : await dispatch(addSubCategory({
                name: subFormData.name,
                categoryId: parseInt(subFormData.categoryId),
                displayOrder: 0,
            }));
        setSaving(false);

        if (addSubCategory.fulfilled.match(resultAction) || editSubCategory.fulfilled.match(resultAction)) {
            notify.success(editingSubCategory ? t.categories.moduleUpdated : t.categories.moduleCreated);
            setIsSubModalOpen(false);
        } else {
            fail(arabicOr(resultAction.payload, t.categories.moduleSaveFailed));
        }
    };

    const term = search.toLowerCase();
    const filteredCategories = categories.filter(cat => cat.name.toLowerCase().includes(term));
    const filteredSubCategories = subCategories.filter(sub =>
        sub.name.toLowerCase().includes(term) || sub.categoryName?.toLowerCase().includes(term));

    const showModules = (cat: Category) => {
        setTab('modules');
        setSearch(cat.name);
    };

    const categoryColumns: Column<Category>[] = [
        { header: t.categories.category, key: 'name', render: (cat) => <span className="table__title" dir="auto">{cat.name}</span> },
        { header: t.categories.modules, key: 'subCategories', render: (cat) => <span className="table__date">{moduleCount(cat)}</span> },
        { header: t.categories.state, key: 'status', render: activeChip },
    ];
    const moduleColumns: Column<SubCategory>[] = [
        { header: t.categories.module, key: 'name', render: (sub) => <span className="table__title" dir="auto">{sub.name}</span> },
        { header: t.categories.category, key: 'categoryName', render: (sub) => <span dir="auto">{sub.categoryName || '—'}</span> },
    ];

    const emptyState = (noMatch: string, title: string, hint: string, addLabel: string, hasError: boolean, total: number, create: () => void) =>
        hasError ? null : total > 0 ? (
            <div className="empty">
                <h2>{noMatch}</h2>
                <button type="button" className="btn" onClick={() => setSearch('')}>{t.common.clearSearch}</button>
            </div>
        ) : (
            <div className="empty">
                <h2>{title}</h2>
                <p>{hint}</p>
                <button type="button" className="btn btn--primary" onClick={create}>{addLabel}</button>
            </div>
        );

    const categoryProps = {
        data: filteredCategories,
        loading: loading && categories.length === 0,
        empty: emptyState(t.categories.noMatchCategories(search), t.categories.noCategoriesTitle, t.categories.noCategoriesText, t.categories.addCategory, Boolean(error), categories.length, () => openCategoryForm()),
        itemName: (cat: Category) => cat.name,
        onView: setViewingCategory,
        onEdit: openCategoryForm,
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id), type: 'category' }),
    };
    const moduleProps = {
        data: filteredSubCategories,
        loading: subLoading && subCategories.length === 0,
        empty: emptyState(t.categories.noMatchModules(search), t.categories.noModulesTitle, t.categories.noModulesText, t.categories.addModule, Boolean(subError), subCategories.length, () => openModuleForm()),
        itemName: (sub: SubCategory) => sub.name,
        onView: setViewingSubCategory,
        onEdit: openModuleForm,
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id), type: 'module' }),
    };

    const failure = isCategories ? error : subError;
    const loadError = failure && arabicOr(failure, isCategories ? t.categories.loadFailed : t.categories.modulesLoadFailed);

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

            {loadError && (
                <LoadError message={loadError} onRetry={() => isCategories ? dispatch(fetchCategories()) : dispatch(fetchSubCategories())} />
            )}

            <div className="toolbar">
                <div className="segmented" role="group" aria-label={t.categories.listLabel}>
                    <button type="button" aria-pressed={isCategories} onClick={() => setTab('categories')}>
                        {t.categories.categoriesTab} <span className="tabular-nums">{categories.length}</span>
                    </button>
                    <button type="button" aria-pressed={!isCategories} onClick={() => setTab('modules')}>
                        {t.categories.modulesTab} <span className="tabular-nums">{subCategories.length}</span>
                    </button>
                </div>
                <div className="toolbar__end">
                    <ViewToggle value={viewMode} onChange={setViewMode} />
                </div>
            </div>
            <div className="toolbar">
                <SearchField value={search} onChange={setSearch} label={isCategories ? t.categories.searchCategories : t.categories.searchModules} />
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
                    <DataTable {...categoryProps} label={t.categories.categoriesTab} columns={categoryColumns} />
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
                <DataTable {...moduleProps} label={t.categories.modulesTab} columns={moduleColumns} />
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
                            <input id="category-name" className="input" required {...arabicValidity} dir="auto" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={t.categories.categoryNamePlaceholder} />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="category-description">{t.categories.description} <small>{t.common.optional}</small></label>
                            <textarea id="category-description" className="textarea" dir="auto" rows={4} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder={t.categories.descriptionPlaceholder} />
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
                        <div className="field">
                            <label className="label" htmlFor="module-name">{t.categories.moduleName}</label>
                            <input id="module-name" className="input" required {...arabicValidity} dir="auto" value={subFormData.name} onChange={(e) => setSubFormData({ ...subFormData, name: e.target.value })} placeholder={t.categories.moduleNamePlaceholder} />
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
