import type React from 'react';
import { t } from '@/i18n/ar/dashboard';

type Field = HTMLInputElement | HTMLTextAreaElement;

/** Native validation bubbles follow the browser's language, so give them Arabic text. */
export const arabicValidity = {
    onInvalid: (e: React.InvalidEvent<Field>) => {
        const field = e.currentTarget;
        field.setCustomValidity(field.validity.typeMismatch ? t.common.invalidEmail : t.common.required);
    },
    onInput: (e: React.FormEvent<Field>) => e.currentTarget.setCustomValidity(''),
};
