import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { errors } from '@/i18n/ar/common';
import { toApiError, unwrap } from '@/lib/api/errors';

const failed = (status: number, data: unknown) => {
    const config = { headers: new AxiosHeaders() };
    const response: AxiosResponse = { status, data, statusText: '', headers: {}, config };
    return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, undefined, response);
};

describe('API errors', () => {
    it('has Arabic text for network failures and timeouts', () => {
        expect(toApiError(new AxiosError('Network Error', 'ERR_NETWORK')).message).toBe(errors.network);
        expect(toApiError(new AxiosError('timeout', 'ECONNABORTED')).message).toBe(errors.timeout);
    });

    it('shows the server message, code and field errors', () => {
        const stale = toApiError(failed(409, { succeeded: false, message: 'تم تعديل هذا السجل.', code: 'stale_data' }));
        expect(stale).toMatchObject({ message: 'تم تعديل هذا السجل.', code: 'stale_data', status: 409 });
        const invalid = toApiError(failed(400, {
            message: 'تحقق من البيانات.',
            validationErrors: [
                { name: 'email', description: 'بريد غير صالح' },
                { name: 'email', description: 'آخر' },
            ],
        }));
        expect(invalid.fieldErrors).toEqual({ email: 'بريد غير صالح' });
    });

    it('never shows English or an empty body to the reader', () => {
        expect(toApiError(failed(500, '<html>Server Error</html>')).message).toBe(errors.server);
        expect(toApiError(failed(503, null)).message).toBe(errors.serviceUnavailable);
        expect(toApiError(failed(429, null)).message).toBe(errors.rateLimited);
        expect(toApiError(failed(422, null)).message).toBe(errors.validationFailed);
        expect(toApiError(failed(403, { message: 'Forbidden' })).message).toBe(errors.forbidden);
        expect(toApiError(failed(400, null), 'بديل').message).toBe('بديل');
        expect(toApiError(failed(400, null)).message).toBe(errors.badRequest);
        expect(toApiError(new TypeError('x is undefined')).message).toBe(errors.generic);
    });

    it('rejects a response that says it failed', async () => {
        await expect(unwrap(Promise.resolve({ succeeded: false, data: null, message: 'لا' }))).rejects.toThrow('لا');
    });
});
