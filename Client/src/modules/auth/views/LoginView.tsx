"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser } from '@/store/slices/auth.slice';
import { notify } from '@/shared/utils/notify';
import { FieldError, invalidProps } from '@/shared/components/FieldError';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';
import { Brand } from '@/shared/components/Brand';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import type { RootState } from '@/store';
import { common, errors } from '@/i18n/ar/common';
import { login as t } from '@/i18n/ar/public';

type PersistedRootState = RootState & { _persist?: { rehydrated?: boolean } };

const LoginView = () => {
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

    return (
        <div className="login">
            <aside className="login__brand">
                <Link href="/" aria-label={common.homeAria}><Brand /></Link>
                <div>
                    <p className="login__slogan">{t.slogan}</p>
                    <p>{t.brandText}</p>
                </div>
                <p className="login__note">{t.studying} <Link href="/">{t.browse}</Link>.</p>
            </aside>

            <main className="login__main">
                <div className="login__theme"><ThemeToggle /></div>
                <div className="login__form">
                    <Link href="/" className="login__logo" aria-label={common.homeAria}><Brand /></Link>
                    <h1>{t.title}</h1>
                    <p>{t.audience}</p>

                    {(error || expired) && <div className="alert" role="alert">{error || errors.sessionExpired}</div>}

                    <form onSubmit={handleLogin} className="flex flex-col gap-4">
                        <div className="field">
                            <label className="label" htmlFor="email">{t.email}</label>
                            <div className="input-wrap">
                                <Mail size={18} aria-hidden />
                                <input id="email" type="email" required autoComplete="email" className="input"
                                    dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" {...invalidProps(fields.email, 'email')} />
                            </div>
                            <FieldError field="email" message={fields.email} />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="password">{t.password}</label>
                            <div className="input-wrap">
                                <Lock size={18} aria-hidden />
                                <input id="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" className="input pe-12"
                                    dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} {...invalidProps(fields.password, 'password')} />
                                <button type="button" className="icon-btn" onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? t.hide : t.show}>
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <FieldError field="password" message={fields.password} />
                        </div>
                        <button type="submit" disabled={isLoading} className="btn btn--primary btn--block">
                            {isLoading ? (
                                <><span className="spinner spinner--sm" aria-hidden /> {t.submitting}</>
                            ) : (
                                <>{t.submit} <ArrowLeft size={18} aria-hidden /></>
                            )}
                        </button>
                    </form>

                    <p className="hint">{t.noAccount}</p>
                    <Link href="/" className="link inline-flex items-center gap-2 self-start"><ArrowRight size={16} aria-hidden /> {t.back}</Link>
                </div>
            </main>
        </div>
    );
};

export default LoginView;
