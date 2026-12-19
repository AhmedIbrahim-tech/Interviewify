"use client";

import React, { useState, useEffect } from "react";
import { Upload } from "lucide-react";
import DashboardLayout from "@/features/dashboard/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Avatar } from "@/features/dashboard/components/Avatar";
import { LoadError, Skeletons } from "@/features/dashboard/components/states";
import { accountService, UpdateProfileDto } from "@/services/accountService";
import { uploadService } from "@/services/uploadService";
import { notify } from "@/lib/notify";
import { arabicValidity } from "@/features/dashboard/components/validity";
import { t, arabicOr, roleLabel } from "@/i18n/ar/dashboard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { updateCredentials } from "@/store/slices/authSlice";

const SettingsPage = () => {
    const dispatch = useAppDispatch();
    const { user, token, refreshToken } = useAppSelector((state) => state.auth);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<"loading" | "failed" | "ready">("loading");
    const [attempt, setAttempt] = useState(0);
    const [profileData, setProfileData] = useState<UpdateProfileDto>({ fullName: "", email: "", profilePicture: "" });
    const [counts, setCounts] = useState<{ categories: number; questions: number; users: number | null } | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await accountService.getProfile();
                if (response.isSuccess && response.data) {
                    setProfileData({
                        fullName: response.data.fullName,
                        email: response.data.email,
                        profilePicture: response.data.profilePicture || "",
                    });
                    setStatus("ready");
                } else {
                    setStatus("failed");
                }
            } catch {
                setStatus("failed");
            }
        };

        const fetchCounts = async () => {
            try {
                const statsRes = await accountService.getStats();
                if (statsRes.isSuccess && statsRes.data) {
                    setCounts({
                        categories: statsRes.data.categoryCount,
                        questions: statsRes.data.questionCount,
                        users: statsRes.data.userCount ?? null,
                    });
                }
            } catch {
                // Counts are secondary: leave them out rather than showing wrong zeros.
            }
        };

        fetchProfile();
        fetchCounts();
    }, [attempt]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await accountService.updateProfile(profileData);
            if (response.isSuccess) {
                notify.success(t.settings.saved);
                if (response.data) {
                    dispatch(
                        updateCredentials({
                            user: {
                                id: Number(response.data.id),
                                name: response.data.fullName,
                                email: response.data.email,
                                role: response.data.role,
                                profilePicture: response.data.profilePicture,
                            },
                            token: token!,
                            refreshToken: refreshToken!,
                        })
                    );
                }
            } else {
                notify.error(arabicOr(response.message, t.settings.saveFailed));
            }
        } catch {
            notify.error(t.settings.saveFailed);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            notify.error(t.users.tooLarge);
            return;
        }

        setLoading(true);
        try {
            const response = await uploadService.upload(file, "profiles");
            if (response.isSuccess && response.data) {
                const imageUrl = response.data;
                const updateRes = await accountService.updateProfile({ ...profileData, profilePicture: imageUrl });

                if (updateRes.isSuccess) {
                    notify.success(t.settings.photoUpdated);
                    setProfileData((prev) => ({ ...prev, profilePicture: imageUrl }));

                    if (user) {
                        dispatch(
                            updateCredentials({
                                user: { ...user, profilePicture: imageUrl },
                                token: token!,
                                refreshToken: refreshToken!,
                            })
                        );
                    }
                } else {
                    notify.error(arabicOr(updateRes.message, t.settings.saveFailed));
                }
            } else {
                notify.error(arabicOr(response.message, t.users.uploadFailed));
            }
        } catch {
            notify.error(t.users.uploadFailed);
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <PageHeader title={t.settings.title} subtitle={t.settings.subtitle} />

            {status === "failed" ? (
                <LoadError message={t.settings.loadError} onRetry={() => { setStatus("loading"); setAttempt((n) => n + 1); }} />
            ) : status === "loading" ? (
                <Skeletons rows={4} label={t.settings.loadingProfile} />
            ) : (
                <div className="settings">
                    <section className="panel settings__who" aria-label={t.settings.yourAccount}>
                        <Avatar name={profileData.fullName} src={profileData.profilePicture} large />
                        <h2 dir="auto">{profileData.fullName}</h2>
                        <p><bdi dir="ltr">{profileData.email}</bdi></p>
                        {user?.role && <span className="chip chip--lime">{roleLabel(user.role)}</span>}
                        <label className="btn btn--sm file-btn" aria-disabled={loading}>
                            <Upload size={16} aria-hidden />
                            {t.settings.changePhoto}
                            <input type="file" className="sr-only" accept="image/*" disabled={loading} onChange={handleImageUpload} />
                        </label>
                        <p className="hint">{t.common.upTo2Mb}</p>
                        {counts && (
                            <p>
                                {t.counts.categories(counts.categories)} · {t.counts.questions(counts.questions)}{counts.users != null && ` · ${t.counts.users(counts.users)}`}
                            </p>
                        )}
                    </section>

                    <section className="panel" aria-labelledby="profile-title">
                        <div className="panel__head"><h2 id="profile-title" className="panel__title">{t.settings.profile}</h2></div>
                        <form onSubmit={handleUpdateProfile} className="panel__body settings__form">
                            <div className="field">
                                <label className="label" htmlFor="profile-name">{t.users.fullName}</label>
                                <input id="profile-name" className="input" required {...arabicValidity} dir="auto" autoComplete="name" value={profileData.fullName} onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })} />
                            </div>
                            <div className="field">
                                <label className="label" htmlFor="profile-email">{t.users.email}</label>
                                <input id="profile-email" type="email" className="input" dir="ltr" required {...arabicValidity} autoComplete="email" value={profileData.email} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} />
                            </div>
                            <button type="submit" disabled={loading} className="btn btn--primary self-start">
                                {loading ? t.common.saving : t.settings.save}
                            </button>
                        </form>
                    </section>
                </div>
            )}
        </DashboardLayout>
    );
};

export default SettingsPage;
