import { useState } from 'react';
import { userService } from '@/modules/dashboard/users/services/user.service';
import { unwrap } from '@/lib/api/errors';
import { attempt } from '@/shared/utils/attempt';
import { t } from '@/i18n/ar/dashboard';
import type { User } from '@/shared/types/user';

/** Viewing, suspending and deleting a user. */
export function useUserActions(refresh: () => void) {
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [viewingUser, setViewingUser] = useState<User | null>(null);

    const toggleStatus = async (u: User) => {
        if (await attempt(unwrap(userService.toggleStatus(Number(u.id))), null, t.users.statusFailed)) refresh();
    };

    const handleDelete = async (id: number) => {
        setConfirmState({ open: false, id: null });
        if (await attempt(unwrap(userService.remove(id)), t.users.deleted, t.users.deleteFailed)) refresh();
    };

    return { confirmState, setConfirmState, viewingUser, setViewingUser, toggleStatus, handleDelete };
}

export type UserActionsState = ReturnType<typeof useUserActions>;
