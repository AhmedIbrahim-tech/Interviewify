import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser } from '@/store/slices/auth.slice';
import { notify } from '@/shared/utils/notify';
import type { RootState } from '@/store';
import { login as t } from '@/i18n/ar/public';

type PersistedRootState = RootState & { _persist?: { rehydrated?: boolean } };

export function useLogin() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const token = useAppSelector((state) => state.auth.token);
    const rehydrated = useAppSelector((state: PersistedRootState) => state._persist?.rehydrated === true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const expired = useAppSelector((state) => state.auth.sessionExpired);
    const [error, setError] = useState('');
    const [fields, setFields] = useState<Record<string, string>>({});

    useEffect(() => {
        if (rehydrated && token) {
            router.replace('/dashboard');
        }
    }, [rehydrated, token, router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setFields({});
        const result = await dispatch(loginUser({ email, password }));
        setIsLoading(false);
        if (loginUser.fulfilled.match(result)) {
            notify.success(t.success);
            router.push('/dashboard');
        } else {
            setError(result.payload?.message || t.invalid);
            setFields(result.payload?.fieldErrors ?? {});
        }
    };

    return {
        email,
        setEmail,
        password,
        setPassword,
        showPassword,
        setShowPassword,
        isLoading,
        expired,
        error,
        fields,
        handleLogin,
    };
}
