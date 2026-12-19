import { t } from '@/i18n/ar/dashboard';
import React from "react";
import { TableFoot, type Paging } from "./TableFoot";
import { CircleCheck, CircleDashed, ExternalLink, Eye, LayoutGrid, List, Pencil, Trash2 } from "lucide-react";

export interface RowActionHandlers<T> {
    /** Names the row in each action's accessible label. */
    itemName: (item: T) => string;
    onView?: (item: T) => void;
    onEdit?: (item: T) => void;
    onDelete?: (id: string | number) => void;
    onToggleStatus?: (item: T) => void;
    isPublished?: (item: T) => boolean;
    openHref?: (item: T) => string;
}

export function RowActions<T extends { id: string | number }>({
    item, itemName, onView, onEdit, onDelete, onToggleStatus, isPublished, openHref,
}: RowActionHandlers<T> & { item: T }) {
    const name = itemName(item);
    const published = isPublished?.(item);
    const action = (label: string, icon: React.ReactNode, onClick: () => void, extra = "") => (
        <button type="button" className={`icon-btn ${extra}`} onClick={onClick} aria-label={t.table.actionOn(label, name)} title={label}>
            {icon}
        </button>
    );

    return (
        <div className="row-actions">
            {onView && action(t.table.view, <Eye size={17} />, () => onView(item), "icon-btn--view")}
            {openHref && (
                <a className="icon-btn icon-btn--link" href={openHref(item)} target="_blank" rel="noopener noreferrer" aria-label={`${t.table.actionOn(t.table.openInBank, name)} ${t.nav.newTab}`} title={t.table.openInBank}>
                    <ExternalLink size={17} />
                </a>
            )}
            {onToggleStatus && action(
                published ? t.table.unpublish : t.table.publish,
                published ? <CircleDashed size={17} /> : <CircleCheck size={17} />,
                () => onToggleStatus(item),
                published ? "icon-btn--sun" : "icon-btn--mint",
            )}
            {onEdit && action(t.table.edit, <Pencil size={17} />, () => onEdit(item), "icon-btn--edit")}
            {onDelete && action(t.table.delete, <Trash2 size={17} />, () => onDelete(item.id), "icon-btn--danger")}
        </div>
    );
}

export type ViewMode = "table" | "grid";

export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (value: ViewMode) => void }) {
    return (
        <div className="segmented" role="group" aria-label={t.table.viewMode}>
            <button type="button" aria-pressed={value === "table"} aria-label={t.table.tableView} title={t.table.tableView} onClick={() => onChange("table")}>
                <List size={18} />
            </button>
            <button type="button" aria-pressed={value === "grid"} aria-label={t.table.cardView} title={t.table.cardView} onClick={() => onChange("grid")}>
                <LayoutGrid size={18} />
            </button>
        </div>
    );
}

interface DataGridProps<T> extends RowActionHandlers<T> {
    data: T[];
    loading?: boolean;
    empty: React.ReactNode;
    renderItem: (item: T) => React.ReactNode;
    paging: Paging;
}

export function DataGrid<T extends { id: string | number }>({ data, loading = false, empty, renderItem, paging, ...handlers }: DataGridProps<T>) {
    if (loading) {
        return (
            <div className="cards" role="status">
                <span className="sr-only">{t.common.loading}</span>
                {[1, 2, 3, 4, 5, 6].map((i) => <span key={i} className="skeleton h-40" aria-hidden />)}
            </div>
        );
    }
    if (data.length === 0) return <>{empty}</>;

    return (
        <>
        <ul className="cards">
            {data.map((item) => (
                <li
                    key={item.id}
                    className={handlers.onView ? "panel panel--clickable" : "panel"}
                    onClick={handlers.onView ? (e) => {
                        if ((e.target as HTMLElement).closest("button, a, input, label, select, textarea, [role='button']")) return;
                        handlers.onView!(item);
                    } : undefined}
                >
                    <div className="cards__body">{renderItem(item)}</div>
                    <div className="cards__foot"><RowActions item={item} {...handlers} /></div>
                </li>
            ))}
        </ul>
        <div className="table-wrap cards__pages">
            <TableFoot {...paging} shown={data.length} />
        </div>
        </>
    );
}
