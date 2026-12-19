"use client";

import { t, roleLabel } from '@/i18n/ar/dashboard';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight, ExternalLink, FileQuestion, FolderOpen, LayoutDashboard, LogOut, Menu, Settings, Users, X } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { logoutUser } from '@/store/slices/authSlice';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Brand } from '@/components/layout/Brand';
import { Avatar } from '@/features/dashboard/components/Avatar';

const navItems = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/dashboard/categories', label: t.nav.categories, icon: FolderOpen },
    { href: '/dashboard/questions', label: t.nav.questions, icon: FileQuestion },
    { href: '/dashboard/users', label: t.nav.users, icon: Users, adminOnly: true },
    { href: '/dashboard/settings', label: t.nav.settings, icon: Settings },
];

function NavList({ isAdmin, pathname, onNavigate }: { isAdmin: boolean; pathname: string; onNavigate?: () => void }) {
    return (
        <nav className="shell__nav" aria-label={t.nav.label}>
            {navItems.filter((item) => !item.adminOnly || isAdmin).map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="nav-link" aria-current={pathname === href ? 'page' : undefined} onClick={onNavigate}>
                    <Icon size={18} aria-hidden />
                    {label}
                </Link>
            ))}
            <div className="shell__nav-end">
                <Link href="/" target="_blank" className="nav-link">
                    <ExternalLink size={18} aria-hidden />
                    {t.nav.viewSite}
                    <span className="sr-only">{t.nav.newTab}</span>
                </Link>
            </div>
        </nav>
    );
}

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAppSelector(state => state.auth);
    const dispatch = useAppDispatch();
    const pathname = usePathname();
    const router = useRouter();
    const drawerRef = useRef<HTMLDialogElement>(null);
    const accountRef = useRef<HTMLDivElement>(null);
    const [accountOpen, setAccountOpen] = useState(false);
    const isAdmin = user?.role === 'Admin';

    const closeDrawer = () => drawerRef.current?.close();

    useEffect(() => {
        const wide = window.matchMedia('(min-width: 900px)');
        const onChange = () => { if (wide.matches) drawerRef.current?.close(); };
        wide.addEventListener('change', onChange);
        return () => wide.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        if (!accountOpen) return;
        const onPointer = (e: PointerEvent) => {
            if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setAccountOpen(false);
            accountRef.current?.querySelector('button')?.focus();
        };
        document.addEventListener('pointerdown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onPointer);
            document.removeEventListener('keydown', onKey);
        };
    }, [accountOpen]);

    const handleSignOut = async () => {
        await dispatch(logoutUser());
        router.push('/login');
    };

    const segments = pathname.split('/').filter(Boolean);
    const crumbs = segments.map((segment, i) => {
        const href = '/' + segments.slice(0, i + 1).join('/');
        return { href, label: navItems.find((n) => n.href === href)?.label ?? segment };
    });

    const brand = (
        <Link href="/dashboard" aria-label={t.nav.brandLink}>
            <Brand />
        </Link>
    );

    return (
        <div className="shell">
            <a href="#main" className="btn btn--primary btn--sm skip-link">{t.nav.skip}</a>

            <aside className="shell__side">
                <div className="shell__brand">{brand}</div>
                <NavList isAdmin={isAdmin} pathname={pathname} />
            </aside>

            <dialog
                ref={drawerRef}
                className="shell__drawer"
                aria-label={t.nav.menu}
                onClick={(e) => { if (e.target === drawerRef.current) closeDrawer(); }}
            >
                <div className="shell__brand">
                    {brand}
                    <button type="button" className="icon-btn" onClick={closeDrawer} aria-label={t.nav.closeMenu}>
                        <X size={20} />
                    </button>
                </div>
                <NavList isAdmin={isAdmin} pathname={pathname} onNavigate={closeDrawer} />
            </dialog>

            <div className="shell__column">
                <header className="shell__bar">
                    <button type="button" className="icon-btn shell__menu" onClick={() => drawerRef.current?.showModal()} aria-label={t.nav.openMenu} aria-haspopup="dialog">
                        <Menu size={20} />
                    </button>
                    <nav aria-label={t.nav.breadcrumb} className="min-w-0">
                        <ol className="shell__crumbs">
                            {crumbs.map((crumb, i) => (
                                <li key={crumb.href}>
                                    {i > 0 && <ChevronRight size={14} className="icon-dir" aria-hidden />}
                                    {i === crumbs.length - 1
                                        ? <span aria-current="page">{crumb.label}</span>
                                        : <Link href={crumb.href}>{crumb.label}</Link>}
                                </li>
                            ))}
                        </ol>
                    </nav>
                    <div className="shell__tools">
                        <ThemeToggle />
                        <div className="account" ref={accountRef}>
                            <button
                                type="button"
                                className="account__button"
                                onClick={() => setAccountOpen((open) => !open)}
                                aria-expanded={accountOpen}
                                aria-label={t.nav.accountMenu(user?.name ?? '')}
                            >
                                <Avatar name={user?.name} src={user?.profilePicture} />
                                <ChevronDown size={14} aria-hidden />
                            </button>
                            {accountOpen && (
                                <div className="account__menu">
                                    <p className="account__who">
                                        <strong dir="auto">{user?.name}</strong>
                                        <span>{user?.role && roleLabel(user.role)} · <bdi dir="ltr">{user?.email}</bdi></span>
                                    </p>
                                    <Link href="/dashboard/settings" className="nav-link" onClick={() => setAccountOpen(false)}>
                                        <Settings size={18} aria-hidden />
                                        {t.nav.settings}
                                    </Link>
                                    <button type="button" className="nav-link" onClick={handleSignOut}>
                                        <LogOut size={18} className="icon-dir" aria-hidden />
                                        {t.nav.signOut}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main id="main" className="shell__main" tabIndex={-1}>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
