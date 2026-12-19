'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
    CircleCheck,
    CircleDashed,
    ExternalLink,
    Eye,
    Lightbulb,
    MoreVertical,
    Pencil,
    Trash2,
} from 'lucide-react';
import { LevelBadge } from '@/shared/components/LevelBadge';
import { BulkSelectionCheckbox } from '@/shared/components/BulkSelectionCheckbox';
import { formatExamplesCount } from '@/shared/utils/arabicPlural';
import { bidiSafe, formatDate, t } from '@/i18n/ar/dashboard';
import type { Question } from '@/shared/types/question';
import { displayTitle, displayTitleDir, statusChip } from '@/modules/dashboard/questions/components/questionDisplay';

export interface QuestionCardProps {
    question: Question;
    onView: (question: Question) => void;
    onEdit: (question: Question) => void;
    onDelete: (id: string | number) => void;
    onToggleStatus: (question: Question) => void;
    openHref: string;
    selected?: boolean;
    onToggleSelect?: (question: Question) => void;
}

export function QuestionCard({
    question,
    onView,
    onEdit,
    onDelete,
    onToggleStatus,
    openHref,
    selected = false,
    onToggleSelect,
}: QuestionCardProps) {
    const title = displayTitle(question);
    const examplesCount = question.examplesCount ?? question.examples?.length ?? 0;
    const menuId = useId();
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    const positionMenu = useCallback(() => {
        const btn = triggerRef.current;
        const menu = menuRef.current;
        if (!btn || !menu) return;
        const rect = btn.getBoundingClientRect();
        const menuWidth = 210;
        const left = Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12));
        const below = window.innerHeight - rect.bottom - 12;
        const top = below >= 160 ? rect.bottom + 6 : Math.max(12, rect.top - 160);
        menu.style.width = `${menuWidth}px`;
        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
    }, []);

    useEffect(() => {
        if (!menuOpen) return;
        const update = () => positionMenu();
        window.addEventListener('resize', update);
        window.addEventListener('scroll', update, true);
        return () => {
            window.removeEventListener('resize', update);
            window.removeEventListener('scroll', update, true);
        };
    }, [menuOpen, positionMenu]);

    const closeMenu = () => {
        menuRef.current?.hidePopover?.();
        triggerRef.current?.focus();
    };

    const openMenu = () => {
        const menu = menuRef.current;
        if (!menu) return;
        positionMenu();
        menu.showPopover?.();
        requestAnimationFrame(() => {
            menu.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
        });
    };

    return (
        <li
            className={`panel panel--clickable qcard ${selected ? 'qcard--selected' : ''}`}
            onClick={(e) => {
                if ((e.target as HTMLElement).closest('button, a, input, label, [role="menu"], [role="menuitem"]')) return;
                onView(question);
            }}
        >
            <div className="qcard__head">
                <span className="qcard__lead">
                    {onToggleSelect && (
                        <BulkSelectionCheckbox checked={selected} onChange={() => onToggleSelect(question)} label={t.table.actionOn(t.table.select, title)} />
                    )}
                    <LevelBadge level={question.level} />
                </span>
                {statusChip(question)}
            </div>

            <div className="qcard__body">
                <h2 className="qcard__title" dir={displayTitleDir()}>{title}</h2>

                <div className="qcard__meta">
                    <p className="qcard__meta-row">
                        <span className="qcard__meta-label">{t.questions.category}:</span>
                        <span className="qcard__meta-val" dir="auto">{bidiSafe(question.categoryName ?? '')}</span>
                    </p>
                    <p className="qcard__meta-row">
                        <span className="qcard__meta-label">{t.questions.module}:</span>
                        <span className="qcard__meta-val" dir="auto">{bidiSafe(question.subCategoryName ?? '')}</span>
                    </p>
                </div>

                <span className="chip chip--muted qcard__examples">
                    <Lightbulb size={13} aria-hidden />
                    <span>{formatExamplesCount(examplesCount)}</span>
                </span>
            </div>

            <div className="qcard__foot">
                <span className="qcard__date">{formatDate(question.createdAt)}</span>
                <div className="qcard__actions">
                    <button
                        type="button"
                        className="icon-btn icon-btn--view"
                        onClick={() => onView(question)}
                        aria-label={t.table.actionOn(t.table.view, title)}
                        title={t.table.view}
                    >
                        <Eye size={17} aria-hidden />
                    </button>
                    <button
                        type="button"
                        className="icon-btn icon-btn--edit"
                        onClick={() => onEdit(question)}
                        aria-label={t.table.actionOn(t.table.edit, title)}
                        title={t.table.edit}
                    >
                        <Pencil size={17} aria-hidden />
                    </button>
                    <button
                        ref={triggerRef}
                        type="button"
                        className="icon-btn"
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        aria-controls={menuId}
                        aria-label={t.table.actionOn(t.table.actions, title)}
                        title={t.table.actions}
                        onClick={() => (menuOpen ? closeMenu() : openMenu())}
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                                e.preventDefault();
                                openMenu();
                            }
                        }}
                    >
                        <MoreVertical size={17} aria-hidden />
                    </button>

                    <div
                        ref={menuRef}
                        id={menuId}
                        role="menu"
                        popover="auto"
                        dir="rtl"
                        className="qcard__menu"
                        aria-label={t.table.actionOn(t.table.actions, title)}
                        onToggle={(e) => setMenuOpen(e.newState === 'open')}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                e.preventDefault();
                                e.stopPropagation();
                                closeMenu();
                                return;
                            }
                            if (e.key === 'Tab') {
                                menuRef.current?.hidePopover?.();
                                return;
                            }
                            const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
                            if (!items.length) return;
                            const idx = items.indexOf(document.activeElement as HTMLElement);
                            let next: number | undefined;
                            if (e.key === 'ArrowDown') next = (idx + 1) % items.length;
                            else if (e.key === 'ArrowUp') next = (idx - 1 + items.length) % items.length;
                            else if (e.key === 'Home') next = 0;
                            else if (e.key === 'End') next = items.length - 1;
                            if (next !== undefined) {
                                e.preventDefault();
                                items[next]?.focus();
                            }
                        }}
                    >
                        <a
                            role="menuitem"
                            className="qcard__menu-item"
                            href={openHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => menuRef.current?.hidePopover?.()}
                        >
                            <ExternalLink size={16} aria-hidden />
                            <span>{t.table.openInBank}</span>
                        </a>
                        <button
                            type="button"
                            role="menuitem"
                            className="qcard__menu-item"
                            onClick={() => {
                                menuRef.current?.hidePopover?.();
                                onToggleStatus(question);
                            }}
                        >
                            {question.isActive ? <CircleDashed size={16} aria-hidden /> : <CircleCheck size={16} aria-hidden />}
                            <span>{question.isActive ? t.table.unpublish : t.table.publish}</span>
                        </button>
                        <button
                            type="button"
                            role="menuitem"
                            className="qcard__menu-item qcard__menu-item--danger"
                            onClick={() => {
                                menuRef.current?.hidePopover?.();
                                onDelete(question.id);
                            }}
                        >
                            <Trash2 size={16} aria-hidden />
                            <span>{t.table.delete}</span>
                        </button>
                    </div>
                </div>
            </div>
        </li>
    );
}
