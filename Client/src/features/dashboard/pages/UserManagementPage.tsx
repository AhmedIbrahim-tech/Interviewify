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
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchUsers, addUser, editUser, removeUser, toggleUserStatus } from '@/store/slices/userSlice';
import { fetchRoles } from '@/store/slices/lookupSlice';
import { uploadService } from '@/services/uploadService';
import { notify } from '@/lib/notify';
import { arabicValidity } from '@/features/dashboard/components/validity';
import { t, arabicOr, roleLabel } from '@/i18n/ar/dashboard';
import { User } from '@/types/user';

export interface UserFormState {
    fullName: string;
    email: string;
    role: string;
    password: string;
    profilePicture: string;
    imageFile?: File | null;
}

const emptyForm: UserFormState = { fullName: '', email: '', role: 'User', password: '', profilePicture: '', imageFile: null };

const roleChip = (user: User) => <StatusBadge label={roleLabel(user.role)} variant={user.role === 'Admin' ? 'primary' : 'default'} />;

const UserManagementPage = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);
    const { items: users, loading, error } = useAppSelector(state => state.users);

    useEffect(() => {
        if (user && user.role !== 'Admin') {
            router.replace('/dashboard');
        }
    }, [user, router]);

    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState<UserFormState>(emptyForm);
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [viewingUser, setViewingUser] = useState<User | null>(null);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    useEffect(() => {
        if (user?.role === 'Admin') {
            dispatch(fetchUsers());
        }
        dispatch(fetchRoles());
    }, [dispatch, user?.role]);

    const fail = (message: string) => {
        setFormError(message);
        notify.error(message);
    };

    const toggleStatus = async (u: User) => {
        const result = await dispatch(toggleUserStatus(Number(u.id)));
        if (!toggleUserStatus.fulfilled.match(result)) {
            notify.error(arabicOr(result.payload, t.users.statusFailed));
        }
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
            key: 'fullName',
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
        { header: t.users.role, key: 'role', render: roleChip },
        { header: t.users.state, key: 'status', render: statusSwitch },
    ];

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, userId?: number) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            fail(t.users.tooLarge);
            return;
        }
        setFormError('');

        if (userId) {
            setUploading(true);
            try {
                const response = await uploadService.upload(file, 'profiles');
                if (response.isSuccess) {
                    const imageUrl = response.data;
                    const result = await dispatch(editUser({
                        id: userId,
                        data: { ...formData, profilePicture: imageUrl },
                    }));
                    if (editUser.fulfilled.match(result)) {
                        // Keep the form in step, or saving afterwards would restore the old picture.
                        setFormData(prev => ({ ...prev, profilePicture: imageUrl }));
                        notify.success(t.users.uploaded);
                        dispatch(fetchUsers());
                    } else {
                        fail(arabicOr(result.payload, t.users.uploadFailed));
                    }
                } else {
                    fail(arabicOr(response.message, t.users.uploadFailed));
                }
            } catch {
                fail(t.users.uploadFailed);
            } finally {
                setUploading(false);
            }
        } else {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, profilePicture: reader.result as string, imageFile: file }));
            };
            reader.readAsDataURL(file);
        }
    };

    const openForm = (u: User | null = null) => {
        setEditingUser(u);
        setFormData(u
            ? { fullName: u.fullName, email: u.email, role: u.role, password: '', profilePicture: u.profilePicture || '', imageFile: null }
            : emptyForm);
        setFormError('');
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);
        try {
            const { imageFile, ...fields } = formData;
            let resultAction;
            if (editingUser) {
                resultAction = await dispatch(editUser({ id: Number(editingUser.id), data: fields }));
            } else {
                let profilePicture = fields.profilePicture;
                if (imageFile) {
                    const uploadRes = await uploadService.upload(imageFile, 'profiles');
                    if (uploadRes.isSuccess) {
                        profilePicture = uploadRes.data!;
                    }
                }
                resultAction = await dispatch(addUser({ ...fields, profilePicture }));
            }

            if (addUser.fulfilled.match(resultAction) || editUser.fulfilled.match(resultAction)) {
                setIsModalOpen(false);
                notify.success(editingUser ? t.users.updated : t.users.created);
            } else {
                fail(arabicOr(resultAction.payload, t.users.saveFailed));
            }
        } catch {
            fail(t.users.saveFailed);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        setConfirmState({ open: false, id: null });
        const resultAction = await dispatch(removeUser(id));
        if (removeUser.fulfilled.match(resultAction)) {
            notify.success(t.users.deleted);
        } else {
            notify.error(arabicOr(resultAction.payload, t.users.deleteFailed));
        }
    };

    const term = search.toLowerCase();
    const filteredUsers = users.filter(u => u.fullName.toLowerCase().includes(term) || u.email.toLowerCase().includes(term));

    const listProps = {
        data: filteredUsers,
        loading: loading && users.length === 0,
        empty: error ? null : users.length > 0 ? (
            <div className="empty">
                <h2>{t.users.noMatch(search)}</h2>
                <button type="button" className="btn" onClick={() => setSearch('')}>{t.common.clearSearch}</button>
            </div>
        ) : (
            <div className="empty">
                <h2>{t.users.emptyTitle}</h2>
                <p>{t.users.emptyText}</p>
                <button type="button" className="btn btn--primary" onClick={() => openForm()}>{t.users.add}</button>
            </div>
        ),
        itemName: (u: User) => u.fullName,
        onView: setViewingUser,
        onEdit: openForm,
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id) }),
    };

    const active = users.filter(u => u.status === 'Active').length;
    const admins = users.filter(u => u.role === 'Admin').length;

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

            {error && <LoadError message={arabicOr(error, t.users.loadFailed)} onRetry={() => dispatch(fetchUsers())} />}

            <div className="toolbar">
                <SearchField value={search} onChange={setSearch} label={t.users.search} />
                <div className="toolbar__end">
                    <ViewToggle value={viewMode} onChange={setViewMode} />
                </div>
            </div>

            {users.length > 0 && (
                <p className="summary">
                    {t.users.summary(users.length, active, admins)}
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
                <DataTable {...listProps} label={t.users.title} columns={columns} />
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
                                        onChange={(e) => handleImageUpload(e, editingUser ? Number(editingUser.id) : undefined)}
                                    />
                                </label>
                                <span className="hint">{t.common.upTo2Mb} {editingUser ? t.users.savedOnChoose : ''}</span>
                            </div>
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="user-name">{t.users.fullName}</label>
                            <input id="user-name" className="input" required {...arabicValidity} dir="auto" autoComplete="off" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="user-email">{t.users.email}</label>
                            <input id="user-email" type="email" className="input" dir="ltr" required {...arabicValidity} autoComplete="off" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="user@interviewify.com" />
                        </div>
                        <LookupSelect
                            type="roles"
                            label={t.users.role}
                            value={formData.role}
                            onChange={(val) => setFormData({ ...formData, role: val.toString() })}
                            placeholder={t.users.selectRole}
                        />
                        {!editingUser && (
                            <div className="field">
                                <label className="label" htmlFor="user-password">{t.users.password}</label>
                                <input id="user-password" type="password" className="input" dir="ltr" required {...arabicValidity} autoComplete="new-password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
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
