import { Dialog } from '@/shared/components/ui/Dialog';
import { t } from '@/i18n/ar/dashboard';
import type { SubCategory } from '@/shared/types/category';

export function ModuleViewDialog({ viewingSubCategory, onClose }: { viewingSubCategory: SubCategory | null; onClose: () => void }) {
    return (
        <Dialog open={viewingSubCategory !== null} onClose={onClose} title={<span dir="auto">{viewingSubCategory?.name}</span>}>
            <div className="dialog__body">
                <dl className="facts">
                    <dt>{t.categories.category}</dt>
                    <dd dir="auto">{viewingSubCategory?.categoryName || '—'}</dd>
                </dl>
            </div>
            <div className="dialog__foot">
                <button type="button" className="btn" onClick={onClose}>{t.common.close}</button>
            </div>
        </Dialog>
    );
}
