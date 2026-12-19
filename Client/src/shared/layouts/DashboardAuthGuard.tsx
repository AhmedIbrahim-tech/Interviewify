'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import type { RootState } from '@/store';
import { t } from '@/i18n/ar/dashboard';

/** Persisted root state includes _persist added by redux-persist. */
type PersistedRootState = RootState & { _persist?: { rehydrated?: boolean } };

/**
 * Guards /dashboard and all nested routes. Waits for redux-persist rehydration
 * before deciding auth, so a reload does not falsely redirect to /login.
 * Unauthenticated users are redirected to /login once rehydration is complete.
 */
export function DashboardAuthGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const token = useAppSelector((state) => state.auth.token);
    const rehydrated = useAppSelector((state: PersistedRootState) => state._persist?.rehydrated === true);

    useEffect(() => {
        if (rehydrated && !token) router.replace('/login');
    }, [rehydrated, token, router]);

    if (!rehydrated || !token) {
        return (
            <div className="flex min-h-screen items-center justify-center" role="status">
                <span className="spinner" aria-hidden />
                <span className="sr-only">{t.nav.loadingDashboard}</span>
            </div>
        );
    }

    return <>{children}</>;
}
