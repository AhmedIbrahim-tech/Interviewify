import React, { useState } from 'react';
import { categoryService } from '@/shared/services/category.service';
import { subCategoryService } from '@/shared/services/subCategory.service';
import { toApiError, unwrap } from '@/lib/api/errors';
import { categoryUpdate, moduleUpdate, toCategoryForm, type CategoryForm } from '@/shared/utils/formPayloads';
import { notify } from '@/shared/utils/notify';
import { t } from '@/i18n/ar/dashboard';
import type { Category, SubCategory } from '@/shared/types/category';
import type { CategoryListState } from '@/modules/dashboard/categories/hooks/useCategoryList';

const emptyCategory: CategoryForm = { name: '', description: '', isActive: true };

/** The create and edit drawers of both tabs; they share one saving and failure state. */
export function useCategoryForms({ categoryId, categoryOptions, refresh }: Pick<CategoryListState, 'categoryId' | 'categoryOptions' | 'refresh'>) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [editingSubCategory, setEditingSubCategory] = useState<SubCategory | null>(null);
    const [formData, setFormData] = useState<CategoryForm>(emptyCategory);
    const [subFormData, setSubFormData] = useState({ name: '', categoryId: '' });
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [fields, setFields] = useState<Record<string, string>>({});

    const fail = (failure: unknown, fallback: string) => {
        const { message, fieldErrors } = toApiError(failure, fallback);
        setFormError(message);
        setFields(fieldErrors);
    };
    const clearFailure = () => { setFormError(''); setFields({}); };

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

    return {
        isModalOpen, setIsModalOpen, isSubModalOpen, setIsSubModalOpen, editingCategory, editingSubCategory,
        formData, setFormData, subFormData, setSubFormData, saving, formError, fields,
        openCategoryForm, openModuleForm, handleSubmit, handleSubSubmit,
    };
}

export type CategoryFormsState = ReturnType<typeof useCategoryForms>;
