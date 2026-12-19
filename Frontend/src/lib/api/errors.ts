import axios from 'axios';
import { errors } from '@/i18n/ar/common';
import type { ApiResponse } from '@/shared/types/api';

/** A failure in the shape every screen needs: a safe Arabic message plus per-field messages. */
export class ApiError extends Error {
    constructor(
        message: string,
        readonly status?: number,
        readonly code?: string,
        readonly fieldErrors: Record<string, string> = {},
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

const BY_STATUS: Record<number, string> = {
    400: errors.badRequest,
    401: errors.unauthorized,
    403: errors.forbidden,
    404: errors.notFound,
    409: errors.conflict,
    413: errors.tooLarge,
    415: errors.unsupported,
    422: errors.validationFailed,
    429: errors.rateLimited,
    503: errors.serviceUnavailable,
};

/** Server text is shown only when it is Arabic; framework or proxy English never reaches the reader. */
const arabic = (message: unknown) =>
    typeof message === 'string' && /[\u0600-\u06FF]/.test(message) ? message : undefined;

function fromBody(body: unknown, status: number | undefined, fallback: string): ApiError {
    const { message, code, validationErrors } = (body && typeof body === 'object' ? body : {}) as Partial<ApiResponse<unknown>>;
    const fields: Record<string, string> = {};
    for (const item of validationErrors ?? []) {
        if (item?.name && !(item.name in fields)) fields[item.name] = item.description;
    }
    const statusText = status === undefined
        ? undefined
        : status === 400 && fallback !== errors.generic
            ? undefined
            : BY_STATUS[status] ?? (status >= 500 ? errors.server : undefined);
    return new ApiError(arabic(message) ?? statusText ?? fallback, status, code ?? undefined, fields);
}

export function toApiError(error: unknown, fallback: string = errors.generic): ApiError {
    if (error instanceof ApiError) return error;
    if (!axios.isAxiosError(error)) return new ApiError(fallback);
    if (error.response) return fromBody(error.response.data, error.response.status, fallback);
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
    return new ApiError(timedOut ? errors.timeout : errors.network, undefined, error.code);
}

/** The data of a response, or an ApiError for anything that failed. */
export async function unwrap<T>(request: Promise<ApiResponse<T>>, fallback?: string): Promise<T> {
    let response: ApiResponse<T>;
    try {
        response = await request;
    } catch (error) {
        throw toApiError(error, fallback);
    }
    if (!response.succeeded) throw fromBody(response, undefined, fallback ?? errors.generic);
    return response.data;
}
