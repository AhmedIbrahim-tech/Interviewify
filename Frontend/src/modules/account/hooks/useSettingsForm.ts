import { useState } from "react";
import { accountService } from "@/shared/services/account.service";
import { uploadService } from "@/shared/services/upload.service";
import { notify } from "@/shared/utils/notify";
import { t } from "@/i18n/ar/dashboard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { userUpdated } from "@/store/slices/auth.slice";
import { toApiError, unwrap } from "@/lib/api/errors";
import { useQuery } from "@/shared/hooks/useQuery";
import type { User } from "@/shared/types/user";

export function useSettingsProfile() {
    return useQuery("profile", (signal) => unwrap(accountService.getProfile(signal), t.settings.loadError), t.settings.loadError);
}

export function useSettingsForm(loaded: User) {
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

    return {
        role,
        saved,
        name,
        setName,
        email,
        setEmail,
        busy,
        error,
        fields,
        counts,
        handleUpdateProfile,
        handleImageUpload,
    };
}
