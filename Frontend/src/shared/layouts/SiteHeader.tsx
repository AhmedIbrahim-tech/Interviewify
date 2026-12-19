"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogIn, LogOut } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout, logoutUser } from "@/store/slices/auth.slice";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import { Brand } from "@/shared/components/Brand";
import { common } from "@/i18n/ar/common";
import { review } from "@/i18n/ar/study";
import { needsReview, useProgress } from "@/shared/utils/progress";

export function SiteHeader() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const due = Object.values(useProgress().ratings).filter(needsReview).length;

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(logout());
  };

  return (
    <header className="site-header">
      <a href="#main" className="skip-link">{common.skipToContent}</a>
      <div className="site-wrap site-header__inner">
        <Link href="/" aria-label={common.homeAria}><Brand /></Link>
        <nav className="site-header__nav" aria-label={common.mainNav}>
          <Link href="/questions" className="site-header__link" aria-current={pathname === "/questions" ? "page" : undefined}>
            {common.questionBank}
          </Link>
          <Link href="/review" className="site-header__link" aria-current={pathname === "/review" ? "page" : undefined}>
            {review.nav}
            {due > 0 && <span className="chip chip--sun">{due}</span>}
          </Link>
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="btn btn--sm btn--primary" title={user?.name}>
                <LayoutDashboard size={16} aria-hidden />
                <span className="site-header__label">{common.dashboard}</span>
                <span className="sr-only">{common.signedInAs(user?.name)}</span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn--sm btn--icon" aria-label={common.logOut} title={common.logOut}>
                <LogOut size={16} className="flip-rtl" />
              </button>
            </>
          ) : (
            <Link href="/login" className="btn btn--sm btn--primary" aria-label={common.signIn}>
              <LogIn size={16} className="flip-rtl" aria-hidden />
              <span className="site-header__label">{common.signIn}</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
