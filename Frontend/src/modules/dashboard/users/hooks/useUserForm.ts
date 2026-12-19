import React, { useState } from 'react';
import { uploadService } from '@/shared/services/upload.service';
import { userService } from '@/modules/dashboard/users/services/user.service';
import { toApiError, unwrap } from '@/lib/api/errors';
import { emptyUserForm, toUserForm, userUpdate, type UserForm } from '@/shared/utils/formPayloads';
import { notify } from '@/shared/utils/notify';
import { t } from '@/i18n/ar/dashboard';
import type { User } from '@/shared/types/user';

interface UserFormState extends UserForm {
    imageFile?: File | null;
}

const emptyForm: UserFormState = emptyUserForm;

/** The create and edit drawer, including the profile picture. */
export function useUserForm(refresh: () => void) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState<UserFormState>(emptyForm);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [fields, setFields] = useState<Record<string, string>>({});

    const fail = (failure: unknown, fallback: string) => {
        const { message, fieldErrors } = toApiError(failure, fallback);
        setFormError(message);
        setFields(fieldErrors);
    };
    const clearFailure = () => { setFormError(''); setFields({}); };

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

    return { isModalOpen, setIsModalOpen, editingUser, formData, setFormData, uploading, saving, formError, fields, openForm, handleImageUpload, handleSubmit };
}

export type UserFormController = ReturnType<typeof useUserForm>;
