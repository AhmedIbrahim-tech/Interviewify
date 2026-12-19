"use client";

import { Plus } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout';
import { PageHeader } from '@/shared/components/PageHeader';
import { ConfirmModal } from '@/shared/components/ConfirmModal';
import { LoadError } from '@/shared/components/states';
import { t } from '@/i18n/ar/dashboard';
import { useUserList } from '@/modules/dashboard/users/hooks/useUserList';
import { useUserForm } from '@/modules/dashboard/users/hooks/useUserForm';
import { useUserActions } from '@/modules/dashboard/users/hooks/useUserActions';
import { UserFilters } from '@/modules/dashboard/users/components/UserFilters';
import { UserList } from '@/modules/dashboard/users/components/UserList';
import { UserFormDrawer } from '@/modules/dashboard/users/components/UserFormDrawer';
import { UserViewDialog } from '@/modules/dashboard/users/components/UserViewDialog';

const UserManagementView = () => {
    const listState = useUserList();
    const form = useUserForm(listState.refresh);
    const actions = useUserActions(listState.refresh);
    const { list, summary, refresh } = listState;
    const { openForm } = form;
    const { confirmState, setConfirmState, suspendConfirm, setSuspendConfirm, confirmSuspend, handleDelete } = actions;

    return (
        <DashboardLayout>
            <PageHeader
                title={t.users.title}
                subtitle={t.users.subtitle}
                action={
                    <button type="button" className="btn btn--primary" onClick={() => openForm()}>
                        <Plus size={18} aria-hidden />
                        {t.users.add}
                    </button>
                }
            />

            {(list.error ?? summary.error) && <LoadError message={(list.error ?? summary.error)!.message} onRetry={refresh} />}

            <UserFilters list={listState} />

            <UserList list={listState} form={form} actions={actions} />

            <UserFormDrawer form={form} />

            <ConfirmModal
                isOpen={confirmState.open}
                onClose={() => setConfirmState({ open: false, id: null })}
                onConfirm={() => confirmState.id !== null && handleDelete(confirmState.id)}
                title={t.users.deleteTitle}
                message={t.users.deleteText}
                confirmText={t.users.deleteTitle}
                cancelText={t.common.cancel}
            />

            <ConfirmModal
                isOpen={suspendConfirm !== null}
                onClose={() => setSuspendConfirm(null)}
                onConfirm={confirmSuspend}
                title={t.users.suspendTitle}
                message={suspendConfirm ? t.users.suspendText(suspendConfirm.fullName) : ''}
                confirmText={t.users.suspendConfirm}
                cancelText={t.common.cancel}
            />

            <UserViewDialog viewingUser={actions.viewingUser} onClose={() => actions.setViewingUser(null)} />
        </DashboardLayout>
    );
};

export default UserManagementView;
