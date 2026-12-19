'use client';

import { useEffect, useRef } from 'react';

interface Props {
    checked: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    onChange: () => void;
    /** The accessible name; shown beside the box only with `showLabel`. */
    label: string;
    showLabel?: boolean;
}

export function BulkSelectionCheckbox({ checked, indeterminate = false, disabled, onChange, label, showLabel }: Props) {
    const ref = useRef<HTMLInputElement>(null);
    // `indeterminate` exists only as a DOM property.
    useEffect(() => {
        if (ref.current) ref.current.indeterminate = indeterminate;
    }, [indeterminate, checked]);

    return (
        <label className="bulk-check">
            <input ref={ref} type="checkbox" checked={checked} disabled={disabled} onChange={onChange}
                aria-label={showLabel ? undefined : label} />
            {showLabel && <span>{label}</span>}
        </label>
    );
}
