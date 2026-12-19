import { BulkSelectionCheckbox } from '@/shared/components/BulkSelectionCheckbox';
import type { PageSelection } from '@/shared/hooks/useBulkSelection';
import { common } from '@/i18n/ar/common';

interface Props {
    pageState: PageSelection;
    pageCount: number;
    total: number;
    selectedCount: number;
    disabled?: boolean;
    selectingAll?: boolean;
    onTogglePage: () => void;
    onSelectAll: () => void;
}

/** Above a list: "this page" and "every result of the current filters" are separate, named choices. */
export function BulkSelectionBar({ pageState, pageCount, total, selectedCount, disabled, selectingAll, onTogglePage, onSelectAll }: Props) {
    const everything = total > 0 && selectedCount >= total;

    return (
        <div className="bulk-select">
            <BulkSelectionCheckbox
                showLabel
                label={common.selectPage(pageCount)}
                checked={pageState === 'all'}
                indeterminate={pageState === 'some'}
                disabled={disabled}
                onChange={onTogglePage}
            />
            {everything ? (
                <span className="bulk-select__note">{common.allResultsSelected(total)}</span>
            ) : total > pageCount && (
                <button type="button" className="btn btn--sm" disabled={disabled || selectingAll} aria-busy={selectingAll} onClick={onSelectAll}>
                    {selectingAll ? common.selecting : common.selectAllResults(total)}
                </button>
            )}
        </div>
    );
}
