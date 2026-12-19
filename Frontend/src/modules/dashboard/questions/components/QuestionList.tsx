import { DataTable, type Column } from '@/shared/components/DataTable';
import { TableFoot } from '@/shared/components/TableFoot';
import { LevelBadge } from '@/shared/components/LevelBadge';
import { t, formatDate } from '@/i18n/ar/dashboard';
import type { Question } from '@/shared/types/question';
import { displayTitle, displayTitleDir, statusChip } from '@/modules/dashboard/questions/components/questionDisplay';
import { QuestionCard } from '@/modules/dashboard/questions/components/QuestionCard';
import type { QuestionListState } from '@/modules/dashboard/questions/hooks/useQuestionList';
import type { QuestionActionsState } from '@/modules/dashboard/questions/hooks/useQuestionActions';

interface Props {
    list: QuestionListState;
    actions: QuestionActionsState;
    selection: { isSelected: (id: number) => boolean; toggle: (id: number, categoryId: number) => void };
}

export function QuestionList({ list: state, actions: handlers, selection }: Props) {
    const { list, filtered, resetFilters, viewMode, questions, paging, firstLoad, sort, setQuery, refresh } = state;
    const { setEditor, setViewingQuestion, setConfirmState, handleToggleStatus } = handlers;

    const columns: Column<Question>[] = [
        {
            header: t.questions.question,
            key: 'Title',
            sortable: true,
            render: (q) => (
                <>
                    <span className="table__title"><span dir={displayTitleDir()}>{displayTitle(q)}</span></span>
                    <span className="table__meta">{q.categoryName} · {q.subCategoryName}</span>
                </>
            ),
        },
        { header: t.questions.level, key: 'Level', sortable: true, render: (q) => <LevelBadge level={q.level} /> },
        { header: t.questions.created, key: 'CreatedAt', sortable: true, render: (q) => <span className="table__date">{formatDate(q.createdAt)}</span> },
        { header: t.questions.state, key: 'Status', sortable: true, render: statusChip },
    ];

    const empty = list.error ? null : filtered ? (
        <div className="empty">
            <h2>{t.questions.noMatchTitle}</h2>
            <p>{t.questions.noMatchText}</p>
            <button type="button" className="btn" onClick={resetFilters}>{t.questions.reset}</button>
        </div>
    ) : (
        <div className="empty">
            <h2>{t.questions.emptyTitle}</h2>
            <p>{t.questions.emptyText}</p>
            <button type="button" className="btn btn--primary" onClick={() => setEditor({ question: null })}>{t.questions.add}</button>
        </div>
    );

    const sharedActions = {
        itemName: displayTitle,
        onView: setViewingQuestion,
        onEdit: (q: Question) => setEditor({ question: q }),
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id) }),
        onToggleStatus: (q: Question) => handleToggleStatus(q, refresh),
        isPublished: (q: Question) => q.isActive,
        openHref: (q: Question) => `/question/${q.id}`,
    };

    const rows = {
        isSelected: (q: Question) => selection.isSelected(Number(q.id)),
        onToggle: (q: Question) => selection.toggle(Number(q.id), q.categoryId),
        label: (q: Question) => t.table.actionOn(t.table.select, displayTitle(q)),
    };

    if (viewMode === 'grid') {
        if (firstLoad) {
            return (
                <div className="cards" role="status">
                    <span className="sr-only">{t.common.loading}</span>
                    {[1, 2, 3, 4, 5, 6].map((i) => <span key={i} className="skeleton h-48" aria-hidden />)}
                </div>
            );
        }
        if (questions.length === 0) return <>{empty}</>;

        return (
            <div key="grid" className="view-stage">
                <ul className="cards qcards-grid">
                    {questions.map((q) => (
                        <QuestionCard
                            key={q.id}
                            question={q}
                            selected={rows.isSelected(q)}
                            onToggleSelect={rows.onToggle}
                            onView={sharedActions.onView}
                            onEdit={sharedActions.onEdit}
                            onDelete={sharedActions.onDelete}
                            onToggleStatus={sharedActions.onToggleStatus}
                            openHref={sharedActions.openHref(q)}
                        />
                    ))}
                </ul>
                <div className="table-wrap cards__pages">
                    <TableFoot {...paging} shown={questions.length} />
                </div>
            </div>
        );
    }

    return (
        <div key="table" className="view-stage">
            <DataTable
                label={t.questions.title}
                data={questions}
                paging={paging}
                columns={columns}
                selection={rows}
                loading={firstLoad}
                empty={empty}
                sortKey={sort.sortBy}
                sortDirection={sort.direction}
                onSort={(key, direction) => setQuery({ sort: key, dir: direction })}
                {...sharedActions}
            />
        </div>
    );
}
