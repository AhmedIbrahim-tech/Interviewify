"use client";

import React, { useState } from "react";
import { Upload } from "lucide-react";
import DashboardLayout from "@/features/dashboard/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Avatar } from "@/features/dashboard/components/Avatar";
import { LoadError, Skeletons } from "@/features/dashboard/components/states";
import { accountService } from "@/services/accountService";
import { uploadService } from "@/services/uploadService";
import { notify } from "@/lib/notify";
import { arabicValidity } from "@/features/dashboard/components/validity";
import { t, roleLabel } from "@/i18n/ar/dashboard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { userUpdated } from "@/store/slices/authSlice";
import { toApiError, unwrap } from "@/lib/apiError";
import { useQuery } from "@/lib/useQuery";
import { FieldError, invalidProps } from "@/components/shared/FieldError";
import type { User } from "@/types/user";

function ProfilePanels({ loaded }: { loaded: User }) {
    const dispatch = useAppDispatch();
    const role = useAppSelector((state) => state.auth.user?.role);
    const [saved, setSaved] = useState(loaded);
    const [name, setName] = useState(loaded.fullName);
    const [email, setEmail] = useState(loaded.email);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [fields, setFields] = useState<Record<string, string>>({});
    const counts = useQuery("stats", (signal) => unwrap(accountService.getStats(signal))).data;

    const save = async (changes: { fullName: string; email: string; profilePicture?: string }, success: string) => {
        const updated = await unwrap(accountService.updateProfile({ ...changes, version: saved.version }), t.settings.saveFailed);
        setSaved(updated);
        dispatch(userUpdated({
            id: Number(updated.id),
            name: updated.fullName,
            email: updated.email,
            role: updated.role,
            profilePicture: updated.profilePicture ?? undefined,
        }));
        notify.success(success);
    };

    const run = async (action: () => Promise<void>, fallback: string) => {
        setBusy(true);
        setError("");
        setFields({});
        try {
            await action();
        } catch (failure) {
            const { message, fieldErrors } = toApiError(failure, fallback);
            setError(message);
            setFields(fieldErrors);
        } finally {
            setBusy(false);
        }
    };

    const handleUpdateProfile = (e: React.FormEvent) => {
        e.preventDefault();
        run(() => save({ fullName: name, email }, t.settings.saved), t.settings.saveFailed);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            setError(t.users.tooLarge);
            return;
        }
        run(async () => {
            const url = await unwrap(uploadService.upload(file, "profiles"), t.users.uploadFailed);
            // Only the picture changes here; unsaved edits in the form stay unsaved.
            await save({ fullName: saved.fullName, email: saved.email, profilePicture: url }, t.settings.photoUpdated);
        }, t.users.uploadFailed);
    };

    return (
        <div className="settings">
            <section className="panel settings__who" aria-label={t.settings.yourAccount}>
                <Avatar name={saved.fullName} src={saved.profilePicture ?? undefined} large />
                <h2 dir="auto">{saved.fullName}</h2>
                <p><bdi dir="ltr">{saved.email}</bdi></p>
                {role && <span className="chip chip--lime">{roleLabel(role)}</span>}
                <label className="btn btn--sm file-btn" aria-disabled={busy}>
                    <Upload size={16} aria-hidden />
                    {t.settings.changePhoto}
                    <input type="file" className="sr-only" accept="image/*" disabled={busy} onChange={handleImageUpload} />
                </label>
                <p className="hint">{t.common.upTo2Mb}</p>
                {counts && (
                    <p>
                        {t.counts.categories(counts.categoryCount)} · {t.counts.questions(counts.questionCount)}{counts.userCount != null && ` · ${t.counts.users(counts.userCount)}`}
                    </p>
                )}
            </section>

            <section className="panel" aria-labelledby="profile-title">
                <div className="panel__head"><h2 id="profile-title" className="panel__title">{t.settings.profile}</h2></div>
                <form onSubmit={handleUpdateProfile} className="panel__body settings__form">
                    <div className="field">
                        <label className="label" htmlFor="profile-name">{t.users.fullName}</label>
                        <input id="profile-name" className="input" required {...arabicValidity} dir="auto" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} {...invalidProps(fields.fullName, "profile-name")} />
                        <FieldError field="profile-name" message={fields.fullName} />
                    </div>
                    <div className="field">
                        <label className="label" htmlFor="profile-email">{t.users.email}</label>
                        <input id="profile-email" type="email" className="input" dir="ltr" required {...arabicValidity} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} {...invalidProps(fields.email, "profile-email")} />
                        <FieldError field="profile-email" message={fields.email} />
                    </div>
                    {error && <p className="alert" role="alert">{error}</p>}
                    <button type="submit" disabled={busy} className="btn btn--primary self-start">
                        {busy ? t.common.saving : t.settings.save}
                    </button>
                </form>
            </section>
        </div>
    );
}

const SettingsPage = () => {
    const profile = useQuery("profile", (signal) => unwrap(accountService.getProfile(signal), t.settings.loadError), t.settings.loadError);

    return (
        <DashboardLayout>
            <PageHeader title={t.settings.title} subtitle={t.settings.subtitle} />

            {profile.error ? (
                <LoadError message={profile.error.message} onRetry={profile.reload} />
            ) : !profile.data || profile.loading ? (
                <Skeletons rows={4} label={t.settings.loadingProfile} />
            ) : (
                <ProfilePanels loaded={profile.data} />
            )}
        </DashboardLayout>
    );
};

export default SettingsPage;
