'use client';

import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { common } from '@/i18n/ar/common';

export interface BulkAction {
    id: string;
    label: string;
    icon: ReactNode;
    tone?: 'primary' | 'danger';
    onClick: () => void;
}

interface Props {
    count: number;
    /** The count in words, with the noun of whatever is selected. */
    countLabel: (count: number) => string;
    actions: BulkAction[];
    onClear: () => void;
}

/** Shown only while something is selected. It stays in the DOM so it can animate out. */
export function BulkActionsToolbar({ count, countLabel, actions, onClear }: Props) {
    // Keeps the last real number on screen while the bar leaves.
    const [shown, setShown] = useState(count);
    if (count > 0 && count !== shown) setShown(count);

    return (
        <div className="bulkbar" data-open={count > 0} role="toolbar" aria-label={common.bulkActions}>
            <p className="bulkbar__count" aria-live="polite">{countLabel(shown)}</p>
            <div className="bulkbar__actions">
                {actions.map((action) => (
                    <button key={action.id} type="button" className={`btn btn--sm ${action.tone ? `btn--${action.tone}` : ''}`} onClick={action.onClick}>
                        {action.icon}
                        {action.label}
                    </button>
                ))}
                <button type="button" className="btn btn--sm" onClick={onClear}>
                    <X size={16} aria-hidden />
                    {common.clearSelection}
                </button>
            </div>
        </div>
    );
}
