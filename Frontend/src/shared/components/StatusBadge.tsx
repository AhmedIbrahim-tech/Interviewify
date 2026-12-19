import React from 'react';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'default' | 'primary' | 'premium' | 'secondary';

interface StatusBadgeProps {
    label: string;
    variant?: BadgeVariant;
    icon?: React.ElementType;
    pulse?: boolean;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const tone: Record<BadgeVariant, string> = {
    success: 'chip--mint',
    warning: 'chip--sun',
    danger: 'chip--coral',
    info: 'chip--lime',
    primary: 'chip--lime',
    premium: 'chip--lime',
    default: '',
    secondary: 'chip--muted',
};

export function StatusBadge({ label, variant = 'default', icon: Icon, className = '' }: StatusBadgeProps) {
    return (
        <span className={`chip ${tone[variant]} ${className}`}>
            {Icon && <Icon size={14} aria-hidden />}
            {label}
        </span>
    );
}
