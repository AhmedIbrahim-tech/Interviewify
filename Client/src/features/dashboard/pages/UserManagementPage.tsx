"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Upload } from 'lucide-react';
import DashboardLayout from '@/features/dashboard/DashboardLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, Column } from '@/components/shared/DataTable';
import { DataGrid, ViewToggle, type ViewMode } from '@/components/shared/DataGrid';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LookupSelect } from '@/components/shared/LookupSelect';
import { Dialog } from '@/components/ui/Dialog';
import { Avatar } from '@/features/dashboard/components/Avatar';
import { SearchField } from '@/features/dashboard/components/SearchField';
import { LoadError } from '@/features/dashboard/components/states';
import { CustomSelect } from '@/components/shared/CustomSelect';
import { FieldError, invalidProps } from '@/components/shared/FieldError';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchRoles } from '@/store/slices/lookupSlice';
import { uploadService } from '@/services/uploadService';
import { userService } from '@/services/userService';
import { toApiError, unwrap } from '@/lib/apiError';
import { attempt } from '@/lib/attempt';
import { emptyUserForm, toUserForm, userUpdate, type UserForm } from '@/lib/formPayloads';
import { readOption, readPage, readPageSize, readSort } from '@/lib/listQuery';
import { notify } from '@/lib/notify';
import { useQuery } from '@/lib/useQuery';
import { usePageInRange, useSearchBox, useUrlQuery } from '@/lib/useUrlQuery';
import { arabicValidity } from '@/features/dashboard/components/validity';
import { t, roleLabel } from '@/i18n/ar/dashboard';
import { User, UsersQuery } from '@/types/user';

interface UserFormState extends UserForm {
    imageFile?: File | null;
}

const emptyForm: UserFormState = emptyUserForm;
const SORTS = ['Name', 'Email', 'Role', 'Status'] as const;
const ROLES = ['Admin', 'User'] as const;
const STATES = ['Active', 'Inactive'] as const;

const roleChip = (user: User) => <StatusBadge label={roleLabel(user.role)} variant={user.role === 'Admin' ? 'primary' : 'default'} />;

const UserManagementPage = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);
    useEffect(() => {
        if (user && user.role !== 'Admin') {
            router.replace('/dashboard');
        }
    }, [user, router]);

    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState<UserFormState>(emptyForm);
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [viewingUser, setViewingUser] = useState<User | null>(null);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [fields, setFields] = useState<Record<string, string>>({});

    const { params, setQuery } = useUrlQuery();
    const { draft, setDraft, search } = useSearchBox();
    const role = readOption(params, 'role', ROLES);
    const state = readOption(params, 'status', STATES);
    const sort = readSort(params, SORTS, 'Name', 'asc');
    const page = readPage(params);
    const pageSize = readPageSize(params);
    const query: UsersQuery = {
        search: search || undefined, role, status: state,
        sortBy: sort.sortBy, sortDescending: sort.sortDescending, page, pageSize,
    };
    const isAdmin = user?.role === 'Admin';
    const list = useQuery(isAdmin ? JSON.stringify(query) : null,
        (signal) => unwrap(userService.getPaged(query, signal), t.users.loadFailed), t.users.loadFailed);
    const summary = useQuery(isAdmin ? 'summary' : null,
        (signal) => unwrap(userService.getSummary(signal), t.users.loadFailed), t.users.loadFailed);
    usePageInRange(page, list.data?.totalPages, list.loading);
    const users = list.data?.items ?? [];
    const refresh = () => { list.reload(); summary.reload(); };
    const filtered = Boolean(search || role || state);
    const clearFilters = () => { setDraft(''); setQuery({ q: null, role: null, status: null }); };

    useEffect(() => {
        dispatch(fetchRoles());
    }, [dispatch]);

    const fail = (failure: unknown, fallback: string) => {
        const { message, fieldErrors } = toApiError(failure, fallback);
        setFormError(message);
        setFields(fieldErrors);
    };
    const clearFailure = () => { setFormError(''); setFields({}); };

    const toggleStatus = async (u: User) => {
        if (await attempt(unwrap(userService.toggleStatus(Number(u.id))), null, t.users.statusFailed)) refresh();
    };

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

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        clearFailure();
        if (file.size > 2 * 1024 * 1024) {
            setFormError(t.users.tooLarge);
            return;
        }

        if (!editingUser) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, profilePicture: String(reader.result), imageFile: file }));
            };
            reader.readAsDataURL(file);
            return;
        }

        setUploading(true);
        try {
            const url = await unwrap(uploadService.upload(file, 'profiles'), t.users.uploadFailed);
            // Only the picture is saved here; unsaved edits in the form stay unsaved.
            const updated = await unwrap(userService.update(Number(editingUser.id),
                userUpdate({ ...toUserForm(editingUser), profilePicture: url }, editingUser)), t.users.uploadFailed);
            setEditingUser(updated);
            setFormData(prev => ({ ...prev, profilePicture: url }));
            notify.success(t.users.uploaded);
            refresh();
        } catch (failure) {
            fail(failure, t.users.uploadFailed);
        } finally {
            setUploading(false);
        }
    };

    const showForm = (record: User | null) => {
        setEditingUser(record);
        setFormData(record ? toUserForm(record) : emptyForm);
        clearFailure();
        setIsModalOpen(true);
    };

    // Editing starts from the record as it is now, so its version is current.
    const openForm = async (u: User | null = null) => {
        if (!u) return showForm(null);
        try {
            showForm(await unwrap(userService.getById(Number(u.id)), t.users.loadFailed));
        } catch (failure) {
            notify.error(toApiError(failure, t.users.loadFailed).message);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearFailure();
        setSaving(true);
        try {
            if (editingUser) {
                await unwrap(userService.update(Number(editingUser.id), userUpdate(formData, editingUser)), t.users.saveFailed);
            } else {
                const { imageFile, ...newUser } = formData;
                const profilePicture = imageFile
                    ? await unwrap(uploadService.upload(imageFile, 'profiles'), t.users.uploadFailed)
                    : undefined;
                await unwrap(userService.create({ ...newUser, profilePicture }), t.users.saveFailed);
            }
            setIsModalOpen(false);
            notify.success(editingUser ? t.users.updated : t.users.created);
            refresh();
        } catch (failure) {
            fail(failure, t.users.saveFailed);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        setConfirmState({ open: false, id: null });
        if (await attempt(unwrap(userService.remove(id)), t.users.deleted, t.users.deleteFailed)) refresh();
    };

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
        paging: {
            page,
            pageSize,
            total: list.data?.totalCount ?? 0,
            onPage: (next: number) => setQuery({ page: next }),
            onPageSize: (size: number) => setQuery({ size }),
        },
        itemName: (u: User) => u.fullName,
        onView: setViewingUser,
        onEdit: openForm,
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id) }),
    };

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

            {viewMode === 'grid' ? (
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
            ) : (
                <DataTable
                    {...listProps}
                    label={t.users.title}
                    columns={columns}
                    sortKey={sort.sortBy}
                    sortDirection={sort.direction}
                    onSort={(key, direction) => setQuery({ sort: key, dir: direction })}
                />
            )}

            <Dialog
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                variant="drawer"
                title={editingUser ? t.users.editTitle : t.users.newTitle}
                description={t.users.formHelp}
            >
                <form className="dialog__form" onSubmit={handleSubmit}>
                    <div className="dialog__body">
                        <div className="upload">
                            <Avatar name={formData.fullName} src={formData.profilePicture} large />
                            <div className="field">
                                <label className="btn btn--sm file-btn" aria-disabled={uploading}>
                                    <Upload size={16} aria-hidden />
                                    {uploading ? t.users.uploading : t.users.choosePhoto}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="sr-only"
                                        disabled={uploading}
                                        onChange={handleImageUpload}
                                    />
                                </label>
                                <span className="hint">{t.common.upTo2Mb} {editingUser ? t.users.savedOnChoose : ''}</span>
                            </div>
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="user-name">{t.users.fullName}</label>
                            <input id="user-name" className="input" required {...arabicValidity} dir="auto" autoComplete="off" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} {...invalidProps(fields.fullName, 'user-name')} />
                            <FieldError field="user-name" message={fields.fullName} />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="user-email">{t.users.email}</label>
                            <input id="user-email" type="email" className="input" dir="ltr" required {...arabicValidity} autoComplete="off" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="user@interviewify.com" {...invalidProps(fields.email, 'user-email')} />
                            <FieldError field="user-email" message={fields.email} />
                        </div>
                        <LookupSelect
                            type="roles"
                            label={t.users.role}
                            value={formData.role}
                            onChange={(val) => setFormData({ ...formData, role: val.toString() })}
                            placeholder={t.users.selectRole}
                        />
                        <FieldError field="user-role" message={fields.role} />
                        {!editingUser && (
                            <div className="field">
                                <label className="label" htmlFor="user-password">{t.users.password}</label>
                                <input id="user-password" type="password" className="input" dir="ltr" required {...arabicValidity} autoComplete="new-password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} {...invalidProps(fields.password, 'user-password')} />
                            <FieldError field="user-password" message={fields.password} />
                            </div>
                        )}
                        {formError && <p className="alert" role="alert">{formError}</p>}
                    </div>
                    <div className="dialog__foot">
                        <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>{t.common.cancel}</button>
                        <button type="submit" className="btn btn--primary" disabled={saving || uploading}>
                            {saving ? t.common.saving : editingUser ? t.users.save : t.users.create}
                        </button>
                    </div>
                </form>
            </Dialog>

            <ConfirmModal
                isOpen={confirmState.open}
                onClose={() => setConfirmState({ open: false, id: null })}
                onConfirm={() => confirmState.id !== null && handleDelete(confirmState.id)}
                title={t.users.deleteTitle}
                message={t.users.deleteText}
                confirmText={t.users.deleteTitle}
                cancelText={t.common.cancel}
            />

            <Dialog open={viewingUser !== null} onClose={() => setViewingUser(null)} title={<span dir="auto">{viewingUser?.fullName}</span>}>
                <div className="dialog__body">
                    {viewingUser && (
                        <>
                            <Avatar name={viewingUser.fullName} src={viewingUser.profilePicture} large />
                            <dl className="facts">
                                <dt>{t.users.email}</dt><dd><bdi dir="ltr">{viewingUser.email}</bdi></dd>
                                <dt>{t.users.role}</dt><dd>{roleLabel(viewingUser.role)}</dd>
                                <dt>{t.users.state}</dt><dd><StatusBadge label={viewingUser.status === 'Active' ? t.status.active : t.status.suspended} variant={viewingUser.status === 'Active' ? 'success' : 'danger'} /></dd>
                                <dt>{t.users.userId}</dt><dd>{viewingUser.id}</dd>
                            </dl>
                        </>
                    )}
                </div>
                <div className="dialog__foot">
                    <button type="button" className="btn" onClick={() => setViewingUser(null)}>{t.common.close}</button>
                </div>
            </Dialog>
        </DashboardLayout>
    );
};

export default UserManagementPage;
