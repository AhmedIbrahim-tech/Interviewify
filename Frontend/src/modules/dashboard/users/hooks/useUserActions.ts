import { useState } from 'react';
import { userService } from '@/modules/dashboard/users/services/user.service';
import { unwrap } from '@/lib/api/errors';
import { attempt } from '@/shared/utils/attempt';
import { t } from '@/i18n/ar/dashboard';
import type { User } from '@/shared/types/user';

/** Viewing, suspending and deleting a user. */
export function useUserActions(refresh: () => void) {
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [suspendConfirm, setSuspendConfirm] = useState<User | null>(null);
    const [viewingUser, setViewingUser] = useState<User | null>(null);

    const runToggleStatus = async (u: User) => {
        if (await attempt(unwrap(userService.toggleStatus(Number(u.id))), null, t.users.statusFailed)) refresh();
    };

    const toggleStatus = async (u: User) => {
        if (u.status === 'Active') {
            setSuspendConfirm(u);
            return;
        }
        await runToggleStatus(u);
    };

    const confirmSuspend = async () => {
        const u = suspendConfirm;
        setSuspendConfirm(null);
        if (u) await runToggleStatus(u);
    };

    const handleDelete = async (id: number) => {
        setConfirmState({ open: false, id: null });
        if (await attempt(unwrap(userService.remove(id)), t.users.deleted, t.users.deleteFailed)) refresh();
    };

    return { confirmState, setConfirmState, suspendConfirm, setSuspendConfirm, confirmSuspend, viewingUser, setViewingUser, toggleStatus, handleDelete };
}

export type UserActionsState = ReturnType<typeof useUserActions>;
