import { StatusBadge } from '@/shared/components/StatusBadge';
import { t } from '@/i18n/ar/dashboard';
import type { Category } from '@/shared/types/category';

export const activeChip = (cat: Category) => (
    <StatusBadge label={cat.isActive !== false ? t.status.active : t.status.inactive} variant={cat.isActive !== false ? 'success' : 'secondary'} />
);
export const moduleCount = (cat: Category) => t.counts.modules(cat.subCategories?.length ?? 0);
