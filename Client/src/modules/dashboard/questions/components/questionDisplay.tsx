import { StatusBadge } from '@/shared/components/StatusBadge';
import { t, bidiSafe } from '@/i18n/ar/dashboard';
import type { Question } from '@/shared/types/question';

export const displayTitle = (q: Question) => bidiSafe(q.titleAr?.trim() || q.title);
export const displayTitleDir = (q: Question) => (q.titleAr?.trim() ? 'rtl' : 'ltr');
export const statusChip = (q: Question) => <StatusBadge label={q.isActive ? t.status.published : t.status.draft} variant={q.isActive ? 'success' : 'warning'} />;
