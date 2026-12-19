"use client";

import { Plus } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout';
import { PageHeader } from '@/shared/components/PageHeader';
import { ConfirmModal } from '@/shared/components/ConfirmModal';
import { LoadError } from '@/shared/components/states';
import { t } from '@/i18n/ar/dashboard';
import { useCategoryList } from '@/modules/dashboard/categories/hooks/useCategoryList';
import { useCategoryForms } from '@/modules/dashboard/categories/hooks/useCategoryForms';
import { useCategoryActions } from '@/modules/dashboard/categories/hooks/useCategoryActions';
import { CategoryToolbar } from '@/modules/dashboard/categories/components/CategoryToolbar';
import { CategoryList } from '@/modules/dashboard/categories/components/CategoryList';
import { CategoryFormDrawer } from '@/modules/dashboard/categories/components/CategoryFormDrawer';
import { ModuleFormDrawer } from '@/modules/dashboard/categories/components/ModuleFormDrawer';
import { CategoryViewDialog } from '@/modules/dashboard/categories/components/CategoryViewDialog';
import { ModuleViewDialog } from '@/modules/dashboard/categories/components/ModuleViewDialog';

const CategoryManagementView = () => {
    const listState = useCategoryList();
    const forms = useCategoryForms(listState);
    const actions = useCategoryActions(listState.refresh);
    const { isCategories, list } = listState;
    const { openCategoryForm, openModuleForm } = forms;
    const { confirmState, setConfirmState, handleDelete } = actions;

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

            <CategoryToolbar list={listState} />

            <CategoryList list={listState} forms={forms} actions={actions} />

            <CategoryFormDrawer forms={forms} />

            <ModuleFormDrawer forms={forms} />

            <ConfirmModal
                isOpen={confirmState.open}
                onClose={() => setConfirmState({ ...confirmState, open: false })}
                onConfirm={handleDelete}
                title={confirmState.type === 'category' ? t.categories.deleteCategory : t.categories.deleteModule}
                message={confirmState.type === 'category' ? t.categories.confirmDeleteCategory : t.categories.confirmDeleteModule}
                confirmText={confirmState.type === 'category' ? t.categories.deleteCategory : t.categories.deleteModule}
                cancelText={t.common.cancel}
            />

            <CategoryViewDialog viewingCategory={actions.viewingCategory} onClose={() => actions.setViewingCategory(null)} />

            <ModuleViewDialog viewingSubCategory={actions.viewingSubCategory} onClose={() => actions.setViewingSubCategory(null)} />
        </DashboardLayout>
    );
};

export default CategoryManagementView;
