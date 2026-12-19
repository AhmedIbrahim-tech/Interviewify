import { ViewToggle } from '@/shared/components/DataGrid';
import { CustomSelect } from '@/shared/components/CustomSelect';
import { SearchField } from '@/shared/components/SearchField';
import { t, roleLabel } from '@/i18n/ar/dashboard';
import { ROLES, type UserListState } from '@/modules/dashboard/users/hooks/useUserList';

export function UserFilters({ list }: { list: UserListState }) {
    const { draft, setDraft, viewMode, setViewMode, role, state, setQuery, summary } = list;
    return (
        <>
            <div className="toolbar">
                <SearchField value={draft} onChange={setDraft} label={t.users.search} />
                <div className="toolbar__end">
                    <ViewToggle value={viewMode} onChange={setViewMode} />
                </div>
            </div>

            <div className="filters">
                <CustomSelect
                    label={t.users.role}
                    options={[{ value: '', label: t.users.allRoles }, ...ROLES.map((value) => ({ value, label: roleLabel(value) }))]}
                    value={role ?? ''}
                    onChange={(value) => setQuery({ role: value })}
                />
                <CustomSelect
                    label={t.users.state}
                    options={[{ value: '', label: t.users.allStates }, { value: 'Active', label: t.status.active }, { value: 'Inactive', label: t.status.suspended }]}
                    value={state ?? ''}
                    onChange={(value) => setQuery({ status: value })}
                />
            </div>

            {summary.data && (
                <p className="summary">
                    {t.users.summary(summary.data.total, summary.data.active, summary.data.admins)}
                </p>
            )}
        </>
    );
}
