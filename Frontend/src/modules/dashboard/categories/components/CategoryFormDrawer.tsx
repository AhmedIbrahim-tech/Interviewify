import { useEffect, useRef } from 'react';
import { Dialog } from '@/shared/components/ui/Dialog';
import { FieldError, invalidProps } from '@/shared/components/FieldError';
import { arabicValidity } from '@/shared/utils/validity';
import { t } from '@/i18n/ar/dashboard';
import type { CategoryFormsState } from '@/modules/dashboard/categories/hooks/useCategoryForms';

export function CategoryFormDrawer({ forms }: { forms: CategoryFormsState }) {
    const { isModalOpen, setIsModalOpen, editingCategory, handleSubmit, formData, setFormData, fields, formError, saving } = forms;
    const dirtyRef = useRef(false);
    useEffect(() => { if (!isModalOpen) dirtyRef.current = false; }, [isModalOpen]);
    const handleClose = () => {
        if (!dirtyRef.current || window.confirm(t.common.discardChanges)) setIsModalOpen(false);
    };
    return (
        <Dialog
            open={isModalOpen}
            onClose={handleClose}
            variant="drawer"
            title={editingCategory ? t.categories.editCategory : t.categories.newCategory}
            description={t.categories.categoryHelp}
        >
            <form className="dialog__form" onSubmit={handleSubmit} onChange={() => { dirtyRef.current = true; }}>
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
                    <button type="button" className="btn" onClick={handleClose}>{t.common.cancel}</button>
                    <button type="submit" className="btn btn--primary" disabled={saving}>
                        {saving ? t.common.saving : editingCategory ? t.categories.saveCategory : t.categories.createCategory}
                    </button>
                </div>
            </form>
        </Dialog>
    );
}
