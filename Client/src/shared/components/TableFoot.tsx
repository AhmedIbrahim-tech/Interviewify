import { useId } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { t } from '@/i18n/ar/dashboard';
import { PAGE_SIZES } from '@/shared/utils/listQuery';

export interface Paging {
    page: number;
    pageSize: number;
    total: number;
    onPage: (page: number) => void;
    onPageSize: (size: number) => void;
}

/** Rows per page and previous/next for a list the server pages. */
export function TableFoot({ page, pageSize, total, shown, onPage, onPageSize }: Paging & { shown: number }) {
    const sizeId = useId();
    const start = (page - 1) * pageSize;

    return (
        <div className="table-foot">
            <div className="table-foot__size">
                <label htmlFor={sizeId}>{t.table.rowsPerPage}</label>
                <select id={sizeId} className="select" value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))}>
                    {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
            </div>
            <div className="pagination__nav">
                <span className="tabular-nums"><bdi dir="ltr">{start + 1}-{start + shown}</bdi> {t.table.of} {total}</span>
                <button type="button" className="icon-btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t.table.previous}>
                    <ChevronLeft size={18} className="icon-dir" />
                </button>
                <button type="button" className="icon-btn" disabled={start + shown >= total} onClick={() => onPage(page + 1)} aria-label={t.table.next}>
                    <ChevronRight size={18} className="icon-dir" />
                </button>
            </div>
        </div>
    );
}
