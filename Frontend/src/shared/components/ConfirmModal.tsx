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
    type = 'danger'
}: ConfirmModalProps) {
    return (
        <Dialog open={isOpen} onClose={onClose} title={title}>
            <div className="dialog__body">
                <p>{message}</p>
            </div>
            <div className="dialog__foot">
                <button type="button" className="btn" onClick={onClose}>{cancelText}</button>
                <button type="button" className={`btn ${buttonTone[type]}`} onClick={onConfirm}>{confirmText}</button>
            </div>
        </Dialog>
    );
}
