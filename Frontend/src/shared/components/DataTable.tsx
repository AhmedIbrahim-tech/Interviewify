import { t } from '@/i18n/ar/dashboard';
import React from "react";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { TableFoot, type Paging } from "./TableFoot";
import { RowActions, type RowActionHandlers } from "./DataGrid";
import { BulkSelectionCheckbox } from "./BulkSelectionCheckbox";

export interface Column<T> {
    header: string;
    key: keyof T | string;
    /** Only takes effect when the table also receives `onSort`. */
    sortable?: boolean;
    render?: (item: T) => React.ReactNode;
}

import type { SortDirection } from "@/shared/utils/listQuery";

export type { SortDirection };

interface DataTableProps<T> extends RowActionHandlers<T> {
    data: T[];
    /** The first column is the row's main content. */
    columns: Column<T>[];
    label: string;
    empty: React.ReactNode;
    loading?: boolean;
    paging: Paging;
    sortKey?: string;
    sortDirection?: SortDirection;
    onSort?: (key: string, direction: SortDirection) => void;
    /** Adds a checkbox column. */
    selection?: { isSelected: (item: T) => boolean; onToggle: (item: T) => void; label: (item: T) => string };
}

export function DataTable<T extends { id: string | number }>({
    data,
    columns,
    label,
    empty,
    loading = false,
    paging,
    sortKey,
    sortDirection,
    onSort,
    selection,
    ...handlers
}: DataTableProps<T>) {
    if (loading) {
        return (
            <div className="skeleton-list" role="status">
                <span className="sr-only">{t.common.loadingOf(label)}</span>
                {[1, 2, 3, 4, 5, 6].map((i) => <span key={i} className="skeleton h-14" aria-hidden />)}
            </div>
        );
    }
    if (data.length === 0) return <>{empty}</>;

    return (
        <div className="table-wrap">
            <div className="table-scroll">
                {/* Explicit roles keep table semantics when rows stack on small screens. */}
                <table className="table table--stack" role="table" aria-label={label}>
                    <thead role="rowgroup">
                        <tr role="row">
                            {selection && <th role="columnheader" scope="col" className="table__select"><span className="sr-only">{t.table.select}</span></th>}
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
                        {data.map((item) => (
                            <tr
                                key={item.id}
                                role="row"
                                className={[handlers.onView && "table__row--clickable", selection?.isSelected(item) && "table__row--selected"].filter(Boolean).join(" ") || undefined}
                                onClick={handlers.onView ? (e) => {
                                    if ((e.target as HTMLElement).closest("button, a, input, label, select, textarea, [role='button']")) return;
                                    handlers.onView!(item);
                                } : undefined}
                            >
                                {selection && (
                                    <td role="cell" className="table__select">
                                        <BulkSelectionCheckbox checked={selection.isSelected(item)} onChange={() => selection.onToggle(item)} label={selection.label(item)} />
                                    </td>
                                )}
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

            <TableFoot {...paging} shown={data.length} />
        </div>
    );
}
