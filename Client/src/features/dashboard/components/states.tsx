import { t } from '@/i18n/ar/dashboard';

/** Failed load: what failed and a way to try again. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div className="alert mb-4" role="alert">
            <span>{message}</span>
            <button type="button" className="btn btn--sm" onClick={onRetry}>{t.common.retry}</button>
        </div>
    );
}

export function Skeletons({ rows = 6, label }: { rows?: number; label: string }) {
    return (
        <div className="skeleton-list" role="status">
            <span className="sr-only">{label}</span>
            {Array.from({ length: rows }, (_, i) => <span key={i} className="skeleton h-14" aria-hidden />)}
        </div>
    );
}
