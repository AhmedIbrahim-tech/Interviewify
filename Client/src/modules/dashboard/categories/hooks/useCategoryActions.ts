import { useState } from 'react';
import { categoryService } from '@/shared/services/category.service';
import { subCategoryService } from '@/shared/services/subCategory.service';
import { unwrap } from '@/lib/api/errors';
import { attempt } from '@/shared/utils/attempt';
import { t } from '@/i18n/ar/dashboard';
import type { Category, SubCategory } from '@/shared/types/category';

/** Viewing and deleting a category or a module. */
export function useCategoryActions(refresh: () => void) {
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null; type: 'category' | 'module' }>({ open: false, id: null, type: 'category' });
    const [viewingCategory, setViewingCategory] = useState<Category | null>(null);
    const [viewingSubCategory, setViewingSubCategory] = useState<SubCategory | null>(null);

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

    return { confirmState, setConfirmState, viewingCategory, setViewingCategory, viewingSubCategory, setViewingSubCategory, handleDelete };
}

export type CategoryActionsState = ReturnType<typeof useCategoryActions>;
