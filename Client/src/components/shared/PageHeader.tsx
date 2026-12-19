import React from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    /** Breadcrumbs are rendered once, in the dashboard top bar. */
    breadcrumbs?: { label: string; href?: string }[];
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
    return (
        <div className="page-header">
            <div className="min-w-0">
                <h1 className="page-header__title">{title}</h1>
                {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
            </div>
            {action}
        </div>
    );
}
