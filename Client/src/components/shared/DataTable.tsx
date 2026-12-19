import { t } from '@/i18n/ar/dashboard';
import React, { useId, useState } from "react";
import { ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { RowActions, type RowActionHandlers } from "./DataGrid";

export interface Column<T> {
    header: string;
    key: keyof T | string;
    /** Only takes effect when the table also receives `onSort`. */
    sortable?: boolean;
    render?: (item: T) => React.ReactNode;
}

export type SortDirection = "asc" | "desc";

interface DataTableProps<T> extends RowActionHandlers<T> {
    data: T[];
    /** The first column is the row's main content. */
    columns: Column<T>[];
    label: string;
    empty: React.ReactNode;
    loading?: boolean;
    pageSize?: number;
    onPageSizeChange?: (size: number) => void;
    sortKey?: string;
    sortDirection?: SortDirection;
    onSort?: (key: string, direction: SortDirection) => void;
}

export function DataTable<T extends { id: string | number }>({
    data,
    columns,
    label,
    empty,
    loading = false,
    pageSize: givenPageSize = 10,
    onPageSizeChange,
    sortKey,
    sortDirection,
    onSort,
    ...handlers
}: DataTableProps<T>) {
    const sizeId = useId();
    const [internalPageSize, setInternalPageSize] = useState(givenPageSize);
    const pageSize = onPageSizeChange ? givenPageSize : internalPageSize;
    const [page, setPage] = useState(1);
    const [seenLength, setSeenLength] = useState(data.length);
    if (seenLength !== data.length) {
        setSeenLength(data.length);
        setPage(1);
    }

    if (loading) {
        return (
            <div className="skeleton-list" role="status">
                <span className="sr-only">{t.common.loadingOf(label)}</span>
                {[1, 2, 3, 4, 5, 6].map((i) => <span key={i} className="skeleton h-14" aria-hidden />)}
            </div>
        );
    }
    if (data.length === 0) return <>{empty}</>;

    const totalPages = Math.ceil(data.length / pageSize);
    const current = Math.min(page, totalPages);
    const start = (current - 1) * pageSize;
    const rows = data.slice(start, start + pageSize);

    const changePageSize = (size: number) => {
        (onPageSizeChange ?? setInternalPageSize)(size);
        setPage(1);
    };

    return (
        <div className="table-wrap">
            <div className="table-scroll">
                {/* Explicit roles keep table semantics when rows stack on small screens. */}
                <table className="table table--stack" role="table" aria-label={label}>
                    <thead role="rowgroup">
                        <tr role="row">
                            {columns.map((col) => {
                                const key = col.key as string;
                                const sortable = Boolean(col.sortable && onSort);
                                const sorted = sortable && sortKey === key;
                                return (
                                    <th key={key} role="columnheader" scope="col" aria-sort={sorted ? (sortDirection === "asc" ? "ascending" : "descending") : undefined}>
                                        {sortable ? (
                                            <button type="button" className="table__sort" onClick={() => onSort!(key, sorted && sortDirection === "desc" ? "asc" : "desc")}>
                                                {col.header}
                                                {!sorted ? <ArrowUpDown size={14} aria-hidden /> : sortDirection === "desc" ? <ChevronDown size={14} aria-hidden /> : <ChevronUp size={14} aria-hidden />}
                                            </button>
                                        ) : col.header}
                                    </th>
                                );
                            })}
                            <th role="columnheader" scope="col" className="table__actions">{t.table.actions}</th>
                        </tr>
                    </thead>
                    <tbody role="rowgroup">
                        {rows.map((item) => (
                            <tr key={item.id} role="row">
                                {columns.map((col, i) => (
                                    <td key={col.key as string} role="cell" data-label={col.header} className={i === 0 ? "table__main" : undefined}>
                                        {col.render ? col.render(item) : (item[col.key as keyof T] as React.ReactNode)}
                                    </td>
                                ))}
                                <td role="cell" className="table__actions">
                                    <RowActions item={item} {...handlers} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="table-foot">
                <div className="table-foot__size">
                    <label htmlFor={sizeId}>{t.table.rowsPerPage}</label>
                    <select id={sizeId} className="select" value={pageSize} onChange={(e) => changePageSize(Number(e.target.value))}>
                        {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>
                <div className="pagination__nav">
                    <span className="tabular-nums"><bdi dir="ltr">{start + 1}-{start + rows.length}</bdi> {t.table.of} {data.length}</span>
                    <button type="button" className="icon-btn" disabled={current <= 1} onClick={() => setPage(current - 1)} aria-label={t.table.previous}>
                        <ChevronLeft size={18} className="icon-dir" />
                    </button>
                    <button type="button" className="icon-btn" disabled={current >= totalPages} onClick={() => setPage(current + 1)} aria-label={t.table.next}>
                        <ChevronRight size={18} className="icon-dir" />
                    </button>
                </div>
            </div>
        </div>
    );
}
