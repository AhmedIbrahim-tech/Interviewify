"use client";

import React from 'react';
import { Dialog } from '@/shared/components/ui/Dialog';
import { common } from '@/i18n/ar/common';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    /** Extra fields under the message. */
    children?: React.ReactNode;
    confirmDisabled?: boolean;
    /** The confirmed action is running: no second submit and no closing. */
    busy?: boolean;
}

const buttonTone = { danger: 'btn--danger', warning: 'btn--sun', info: 'btn--primary' };

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = common.confirm,
    cancelText = common.cancel,
    type = 'danger',
    children,
    confirmDisabled = false,
    busy = false,
}: ConfirmModalProps) {
    return (
        <Dialog open={isOpen} onClose={busy ? () => {} : onClose} title={title}>
            <div className="dialog__body">
                <p>{message}</p>
                {children}
            </div>
            <div className="dialog__foot">
                <button type="button" className="btn" disabled={busy} onClick={onClose}>{cancelText}</button>
                <button type="button" className={`btn ${buttonTone[type]}`} disabled={busy || confirmDisabled} aria-busy={busy} onClick={onConfirm}>
                    {busy ? common.working : confirmText}
                </button>
            </div>
        </Dialog>
    );
}
