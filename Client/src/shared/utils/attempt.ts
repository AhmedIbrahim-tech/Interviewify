import { toApiError } from '@/lib/api/errors';
import { notify } from '@/shared/utils/notify';

/** Runs a one-click change (delete, toggle) and reports the outcome once. */
export async function attempt(change: Promise<unknown>, success: string | null, fallback: string): Promise<boolean> {
    try {
        await change;
        if (success) notify.success(success);
        return true;
    } catch (error) {
        notify.error(toApiError(error, fallback).message);
        return false;
    }
}
