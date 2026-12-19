"use client";

import React, { useId } from 'react';
import { LucideIcon } from 'lucide-react';
import { common } from '@/i18n/ar/common';

interface Option {
    value: string | number;
    label: string;
}

interface CustomSelectProps {
    options: Option[];
    value: string | number;
    onChange: (value: string | number) => void;
    placeholder?: string;
    icon?: LucideIcon;
    disabled?: boolean;
    label?: string;
    className?: string;
    direction?: 'top' | 'bottom';
}

/** Labelled native select: keyboard, screen reader and mobile pickers work for free. */
export const CustomSelect: React.FC<CustomSelectProps> = ({
    options,
    value,
    onChange,
    placeholder = common.selectOption,
    disabled = false,
    label,
    className = "",
}) => {
    const id = useId();
    const hasValue = options.some(opt => opt.value.toString() === value.toString());

    return (
        <div className={`field ${className}`}>
            {label && <label className="label" htmlFor={id}>{label}</label>}
            <select
                id={id}
                className="select"
                value={hasValue ? value.toString() : ""}
                disabled={disabled}
                aria-label={label ? undefined : placeholder}
                onChange={(e) => {
                    const picked = options.find(opt => opt.value.toString() === e.target.value);
                    if (picked) onChange(picked.value);
                }}
            >
                {!hasValue && <option value="" disabled>{placeholder}</option>}
                {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
        </div>
    );
};
