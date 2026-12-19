import { useEffect, useRef } from 'react';
import { Upload } from 'lucide-react';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Avatar } from '@/shared/components/Avatar';
import { FieldError, invalidProps } from '@/shared/components/FieldError';
import { LookupSelect } from '@/shared/components/LookupSelect';
import { arabicValidity } from '@/shared/utils/validity';
import { t } from '@/i18n/ar/dashboard';
import type { UserFormController } from '@/modules/dashboard/users/hooks/useUserForm';

export function UserFormDrawer({ form }: { form: UserFormController }) {
    const { isModalOpen, setIsModalOpen, editingUser, handleSubmit, formData, setFormData, uploading, handleImageUpload, fields, formError, saving } = form;
    const dirtyRef = useRef(false);
    useEffect(() => { if (!isModalOpen) dirtyRef.current = false; }, [isModalOpen]);
    const handleClose = () => {
        if (!dirtyRef.current || window.confirm(t.common.discardChanges)) setIsModalOpen(false);
    };
    return (
        <Dialog
            open={isModalOpen}
            onClose={handleClose}
            variant="drawer"
            title={editingUser ? t.users.editTitle : t.users.newTitle}
            description={t.users.formHelp}
        >
            <form className="dialog__form" onSubmit={handleSubmit} onChange={() => { dirtyRef.current = true; }}>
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
                    <button type="button" className="btn" onClick={handleClose}>{t.common.cancel}</button>
                    <button type="submit" className="btn btn--primary" disabled={saving || uploading}>
                        {saving ? t.common.saving : editingUser ? t.users.save : t.users.create}
                    </button>
                </div>
            </form>
        </Dialog>
    );
}
