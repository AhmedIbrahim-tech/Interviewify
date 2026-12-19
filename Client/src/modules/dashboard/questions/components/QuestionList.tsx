import { DataTable, type Column } from '@/shared/components/DataTable';
import { DataGrid } from '@/shared/components/DataGrid';
import { LevelBadge } from '@/shared/components/LevelBadge';
import { t, formatDate } from '@/i18n/ar/dashboard';
import type { Question } from '@/shared/types/question';
import { displayTitle, displayTitleDir, statusChip } from '@/modules/dashboard/questions/components/questionDisplay';
import type { QuestionListState } from '@/modules/dashboard/questions/hooks/useQuestionList';
import type { QuestionActionsState } from '@/modules/dashboard/questions/hooks/useQuestionActions';

export function QuestionList({ list: state, actions: handlers }: { list: QuestionListState; actions: QuestionActionsState }) {
    const { list, filtered, resetFilters, viewMode, questions, paging, firstLoad, sort, setQuery, refresh } = state;
    const { setEditor, setViewingQuestion, setConfirmState, handleToggleStatus } = handlers;

    const columns: Column<Question>[] = [
        {
            header: t.questions.question,
            key: 'Title',
            sortable: true,
            render: (q) => (
                <>
                    <span className="table__title"><span dir={displayTitleDir(q)}>{displayTitle(q)}</span></span>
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

    const actions = {
        itemName: displayTitle,
        onView: setViewingQuestion,
        onEdit: (q: Question) => setEditor({ question: q }),
        onDelete: (id: string | number) => setConfirmState({ open: true, id: Number(id) }),
        onToggleStatus: (q: Question) => handleToggleStatus(q, refresh),
        isPublished: (q: Question) => q.isActive,
        openHref: (q: Question) => `/question/${q.id}`,
    };
    if (viewMode === 'grid') {
        return (
            <DataGrid
                data={questions}
                paging={paging}
                loading={firstLoad}
                empty={empty}
                {...actions}
                renderItem={(q) => (
                    <>
                        <h2 className="w-full" dir={displayTitleDir(q)}>{displayTitle(q)}</h2>
                        <p>{q.categoryName} · {q.subCategoryName}</p>
                        <div className="tags">
                            {statusChip(q)}
                            <LevelBadge level={q.level} />
                            <span className="hint">{formatDate(q.createdAt)}</span>
                        </div>
                    </>
                )}
            />
        );
    }
    return (
        <DataTable
            label={t.questions.title}
            data={questions}
            paging={paging}
            columns={columns}
            loading={firstLoad}
            empty={empty}
            sortKey={sort.sortBy}
            sortDirection={sort.direction}
            onSort={(key, direction) => setQuery({ sort: key, dir: direction })}
            {...actions}
        />
    );
}
