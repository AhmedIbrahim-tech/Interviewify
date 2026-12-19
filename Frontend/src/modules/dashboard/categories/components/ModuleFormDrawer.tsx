import { useEffect, useRef } from 'react';
import { Dialog } from '@/shared/components/ui/Dialog';
import { FieldError, invalidProps } from '@/shared/components/FieldError';
import { LookupSelect } from '@/shared/components/LookupSelect';
import { arabicValidity } from '@/shared/utils/validity';
import { t } from '@/i18n/ar/dashboard';
import type { CategoryFormsState } from '@/modules/dashboard/categories/hooks/useCategoryForms';

export function ModuleFormDrawer({ forms }: { forms: CategoryFormsState }) {
    const { isSubModalOpen, setIsSubModalOpen, editingSubCategory, handleSubSubmit, subFormData, setSubFormData, fields, formError, saving } = forms;
    const dirtyRef = useRef(false);
    useEffect(() => { if (!isSubModalOpen) dirtyRef.current = false; }, [isSubModalOpen]);
    const handleClose = () => {
        if (!dirtyRef.current || window.confirm(t.common.discardChanges)) setIsSubModalOpen(false);
    };
    return (
        <Dialog
            open={isSubModalOpen}
            onClose={handleClose}
            variant="drawer"
            title={editingSubCategory ? t.categories.editModule : t.categories.newModule}
            description={t.categories.moduleHelp}
        >
            <form className="dialog__form" onSubmit={handleSubSubmit} onChange={() => { dirtyRef.current = true; }}>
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
                    <button type="button" className="btn" onClick={handleClose}>{t.common.cancel}</button>
                    <button type="submit" className="btn btn--primary" disabled={saving}>
                        {saving ? t.common.saving : editingSubCategory ? t.categories.saveModule : t.categories.createModule}
                    </button>
                </div>
            </form>
        </Dialog>
    );
}
