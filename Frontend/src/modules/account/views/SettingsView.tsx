"use client";

import React from "react";
import { Upload } from "lucide-react";
import DashboardLayout from "@/shared/layouts/DashboardLayout";
import { PageHeader } from "@/shared/components/PageHeader";
import { Avatar } from "@/shared/components/Avatar";
import { LoadError, Skeletons } from "@/shared/components/states";
import { arabicValidity } from "@/shared/utils/validity";
import { t, roleLabel } from "@/i18n/ar/dashboard";
import { FieldError, invalidProps } from "@/shared/components/FieldError";
import type { User } from "@/shared/types/user";
import { useSettingsForm, useSettingsProfile } from "@/modules/account/hooks/useSettingsForm";

function ProfilePanels({ loaded }: { loaded: User }) {
    const {
        role, saved, name, setName, email, setEmail, busy, error, fields, counts,
        handleUpdateProfile, handleImageUpload,
    } = useSettingsForm(loaded);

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

const SettingsView = () => {
    const profile = useSettingsProfile();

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

export default SettingsView;
