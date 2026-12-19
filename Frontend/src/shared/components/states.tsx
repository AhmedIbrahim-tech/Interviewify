'use client';

import React from 'react';
import Link from 'next/link';
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Inbox,
    Info,
    RotateCcw,
    ShieldAlert,
    type LucideIcon,
} from 'lucide-react';
import { common, errors } from '@/i18n/ar/common';

interface ErrorStateProps {
    title?: string;
    description?: string;
    onRetry?: () => void;
    retryLabel?: string;
    icon?: LucideIcon;
    action?: React.ReactNode;
}

/** Full content loading error: neutral surface, Neo-Brutalism border/shadow, error icon badge, and primary mint retry. */
export function ErrorState({
    title = errors.loadFailedTitle,
    description = errors.loadFailedDesc,
    onRetry,
    retryLabel = common.retry,
    icon: Icon = AlertTriangle,
    action,
}: ErrorStateProps) {
    return (
        <div className="error-state" role="alert">
            <span className="error-state__icon" aria-hidden>
                <Icon size={22} />
            </span>
            <h2 className="error-state__title">{title}</h2>
            {description && <p className="error-state__desc">{description}</p>}
            {(onRetry || action) && (
                <div className="error-state__actions">
                    {onRetry && (
                        <button type="button" className="btn btn--primary btn--sm" onClick={onRetry}>
                            <RotateCcw size={15} aria-hidden />
                            <span>{retryLabel}</span>
                        </button>
                    )}
                    {action}
                </div>
            )}
        </div>
    );
}

type AlertVariant = 'error' | 'warning' | 'info' | 'success';

const ALERT_ICONS: Record<AlertVariant, LucideIcon> = {
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
    success: CheckCircle2,
};

interface InlineAlertProps {
    title: string;
    description?: string;
    variant?: AlertVariant;
    onRetry?: () => void;
    retryLabel?: string;
    action?: React.ReactNode;
    className?: string;
}

/** Compact section or form alert with subtle semantic background and no solid-pink saturation. */
export function InlineAlert({
    title,
    description,
    variant = 'error',
    onRetry,
    retryLabel = common.retry,
    action,
    className = '',
}: InlineAlertProps) {
    const Icon = ALERT_ICONS[variant];
    const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

    return (
        <div className={`inline-alert inline-alert--${variant} ${className}`.trim()} role={role}>
            <span className="inline-alert__icon" aria-hidden>
                <Icon size={18} />
            </span>
            <div className="inline-alert__body">
                <p className="inline-alert__title">{title}</p>
                {description && <p className="inline-alert__desc">{description}</p>}
            </div>
            {(onRetry || action) && (
                <div className="inline-alert__actions">
                    {onRetry && (
                        <button type="button" className="btn btn--sm" onClick={onRetry}>
                            <RotateCcw size={14} aria-hidden />
                            <span>{retryLabel}</span>
                        </button>
                    )}
                    {action}
                </div>
            )}
        </div>
    );
}

interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: LucideIcon;
    action?: React.ReactNode;
    className?: string;
}

/** Unified empty state for search, filters, tables, and lists. */
export function EmptyState({
    title,
    description,
    icon: Icon = Inbox,
    action,
    className = '',
}: EmptyStateProps) {
    return (
        <div className={`empty ${className}`.trim()}>
            <span className="empty__icon" aria-hidden>
                <Icon size={22} />
            </span>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
            {action && <div className="empty__actions">{action}</div>}
        </div>
    );
}

/** Standardized access-denied state. */
export function AccessDeniedState({
    title = errors.accessDeniedTitle,
    description = errors.accessDeniedDesc,
    href = '/',
    actionLabel = errors.backHome,
}: {
    title?: string;
    description?: string;
    href?: string;
    actionLabel?: string;
}) {
    return (
        <ErrorState
            title={title}
            description={description}
            icon={ShieldAlert}
            action={<Link href={href} className="btn btn--primary btn--sm">{actionLabel}</Link>}
        />
    );
}

/** Compact failed-load inline alert. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return <InlineAlert title={message} onRetry={onRetry} className="mb-4" />;
}

export function Skeletons({ rows = 6, label }: { rows?: number; label: string }) {
    return (
        <div className="skeleton-list" role="status">
            <span className="sr-only">{label}</span>
            {Array.from({ length: rows }, (_, i) => <span key={i} className="skeleton h-14" aria-hidden />)}
        </div>
    );
}
