import { DataTable, type Column } from '@/shared/components/DataTable';
import { DataGrid } from '@/shared/components/DataGrid';
import { Avatar } from '@/shared/components/Avatar';
import { t } from '@/i18n/ar/dashboard';
import type { User } from '@/shared/types/user';
import { roleChip } from '@/modules/dashboard/users/components/roleChip';
import type { UserListState } from '@/modules/dashboard/users/hooks/useUserList';
import type { UserFormController } from '@/modules/dashboard/users/hooks/useUserForm';
import type { UserActionsState } from '@/modules/dashboard/users/hooks/useUserActions';

interface UserListProps {
    list: UserListState;
    form: UserFormController;
    actions: UserActionsState;
}

export function UserList({ list: state, form, actions }: UserListProps) {
    const { list, users, filtered, search, clearFilters, paging, viewMode, sort, setQuery } = state;
    const { openForm } = form;
    const { toggleStatus, setViewingUser, setConfirmState } = actions;

    const statusSwitch = (u: User) => (
        <label className="switch">
            <input type="checkbox" role="switch" checked={u.status === 'Active'} onChange={() => toggleStatus(u)} aria-label={t.users.accountActive(u.fullName)} />
            <span className="font-extrabold text-sm">{u.status === 'Active' ? t.status.active : t.status.suspended}</span>
        </label>
    );

    const columns: Column<User>[] = [
        {
            header: t.users.user,
            key: 'Name',
            sortable: true,
            render: (u) => (
                <div className="identity">
                    <Avatar name={u.fullName} src={u.profilePicture} />
                    <div>
                        <span className="table__title" dir="auto">{u.fullName}</span>
                        <span className="table__meta"><bdi dir="ltr">{u.email}</bdi></span>
                    </div>
                </div>
            ),
        },
        { header: t.users.role, key: 'Role', sortable: true, render: roleChip },
        { header: t.users.state, key: 'Status', sortable: true, render: statusSwitch },
    ];

    const listProps = {
        data: users,
        loading: list.loading && !list.data,
        empty: list.error ? null : filtered ? (
            <div className="empty">
                <h2>{search ? t.users.noMatch(search) : t.users.noMatchFilters}</h2>
                <button type="button" className="btn" onClick={clearFilters}>{t.users.clearFilters}</button>
            </div>
        ) : (
            <div className="empty">
                <h2>{t.users.emptyTitle}</h2>
                <p>{t.users.emptyText}</p>
                <button type="button" className="btn btn--primary" onClick={() => openForm()}>{t.users.add}</button>
            </div>
        ),
        paging,
        itemName: (u: User) => u.fullName,
        onView: setViewingUser,
        onEdit: openForm,
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id) }),
    };

    if (viewMode === 'grid') {
        return (
            <DataGrid
                {...listProps}
                renderItem={(u) => (
                    <>
                        <Avatar name={u.fullName} src={u.profilePicture} />
                        <h2 dir="auto">{u.fullName}</h2>
                        <p><bdi dir="ltr">{u.email}</bdi></p>
                        {roleChip(u)}
                        {statusSwitch(u)}
                    </>
                )}
            />
        );
    }
    return (
        <DataTable
            {...listProps}
            label={t.users.title}
            columns={columns}
            sortKey={sort.sortBy}
            sortDirection={sort.direction}
            onSort={(key, direction) => setQuery({ sort: key, dir: direction })}
        />
    );
}
