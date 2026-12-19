import { Dialog } from '@/shared/components/ui/Dialog';
import { t } from '@/i18n/ar/dashboard';
import type { Category } from '@/shared/types/category';
import { activeChip } from '@/modules/dashboard/categories/components/categoryDisplay';

export function CategoryViewDialog({ viewingCategory, onClose }: { viewingCategory: Category | null; onClose: () => void }) {
    return (
        <Dialog open={viewingCategory !== null} onClose={onClose} title={<span dir="auto">{viewingCategory?.name}</span>}>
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
                <button type="button" className="btn" onClick={onClose}>{t.common.close}</button>
            </div>
        </Dialog>
    );
}
