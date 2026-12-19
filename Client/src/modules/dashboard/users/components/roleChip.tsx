import { StatusBadge } from '@/shared/components/StatusBadge';
import { roleLabel } from '@/i18n/ar/dashboard';
import type { User } from '@/shared/types/user';

export const roleChip = (user: User) => <StatusBadge label={roleLabel(user.role)} variant={user.role === 'Admin' ? 'primary' : 'default'} />;
