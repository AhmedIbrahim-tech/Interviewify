"use client";

import React, { useId, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, LucideIcon } from 'lucide-react';
import { common } from '@/i18n/ar/common';

interface Option { value: string | number; label: string; disabled?: boolean }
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
    searchable?: boolean;
    error?: string;
}

/** Native popover stays in the dialog's focus scope and escapes overflow containers. */
export function CustomSelect({ options, value, onChange, placeholder = common.selectOption,
    disabled = false, label, className = '', searchable = options.length > 10, error }: CustomSelectProps) {
    const id = useId();
    const trigger = useRef<HTMLButtonElement>(null);
    const popup = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const selected = options.find(option => String(option.value) === String(value));
    const filtered = options.filter(option => option.label.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
    const close = () => { popup.current?.hidePopover?.(); trigger.current?.focus(); };
    const show = () => {
        const button = trigger.current;
        const panel = popup.current;
        if (!button || !panel || disabled) return;
        setSearch('');
        const rect = button.getBoundingClientRect();
        const below = window.innerHeight - rect.bottom - 12;
        const above = rect.top - 12;
        const height = Math.min(320, Math.max(below, above));
        panel.style.width = `${Math.min(rect.width, window.innerWidth - 24)}px`;
        panel.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - rect.width - 12))}px`;
        panel.style.top = `${below >= Math.min(320, above) ? rect.bottom + 6 : Math.max(12, rect.top - height - 6)}px`;
        panel.style.maxHeight = `${height}px`;
        panel.showPopover();
        requestAnimationFrame(() => {
            (panel.querySelector<HTMLInputElement>('input') ?? panel.querySelector<HTMLButtonElement>('[aria-selected="true"]:not(:disabled)') ?? panel.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)'))?.focus();
        });
    };
    return <div className={`field unified-select ${className}`}>
        {label && <label className="label" htmlFor={id}>{label}</label>}
        <button ref={trigger} id={id} type="button" role="combobox" className="select unified-select__trigger"
            disabled={disabled} aria-label={label ? undefined : placeholder} aria-haspopup="listbox"
            aria-expanded={open} aria-controls={`${id}-list`} aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onClick={() => open ? close() : show()}
            onKeyDown={event => { if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); show(); } }}>
            <bdi>{selected?.label ?? placeholder}</bdi>
            {open ? <ChevronUp size={18} aria-hidden /> : <ChevronDown size={18} aria-hidden />}
        </button>
        <div ref={popup} popover="auto" className="unified-select__popup" dir="rtl"
            onToggle={event => setOpen(event.newState === 'open')}
            onKeyDown={event => {
                if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
                if (event.key === 'Tab') { popup.current?.hidePopover(); return; }
                const buttons = Array.from(popup.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? []);
                const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
                let next: number | undefined;
                if (event.key === 'ArrowDown') next = (index + 1) % buttons.length;
                if (event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
                if (event.key === 'Home' && event.target instanceof HTMLButtonElement) next = 0;
                if (event.key === 'End' && event.target instanceof HTMLButtonElement) next = buttons.length - 1;
                if (next !== undefined) { event.preventDefault(); buttons[next]?.focus(); }
            }}>
            {searchable && <input className="input" type="search" aria-label="البحث في الخيارات" placeholder="ابحث في الخيارات" value={search} onChange={event => setSearch(event.target.value)} />}
            <div id={`${id}-list`} role="listbox" aria-label={label ?? placeholder}>
                {filtered.map(option => <button type="button" role="option" tabIndex={-1} key={option.value}
                    aria-selected={String(option.value) === String(value)} disabled={option.disabled}
                    className="unified-select__option" onClick={() => { onChange(option.value); close(); }}>
                    <bdi>{option.label}</bdi>{String(option.value) === String(value) && <Check size={18} aria-hidden />}
                </button>)}
            </div>
            {!filtered.length && <p role="status">لا توجد خيارات</p>}
        </div>
        {error && <p id={`${id}-error`} className="field__error" role="alert">{error}</p>}
    </div>;
}
