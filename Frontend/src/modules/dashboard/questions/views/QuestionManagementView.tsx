"use client";

import { Plus } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout';
import { PageHeader } from '@/shared/components/PageHeader';
import { ConfirmModal } from '@/shared/components/ConfirmModal';
import { LoadError } from '@/shared/components/states';
import { t } from '@/i18n/ar/dashboard';
import { useQuestionList } from '@/modules/dashboard/questions/hooks/useQuestionList';
import { useQuestionActions } from '@/modules/dashboard/questions/hooks/useQuestionActions';
import { QuestionFilters } from '@/modules/dashboard/questions/components/QuestionFilters';
import { QuestionList } from '@/modules/dashboard/questions/components/QuestionList';
import { QuestionViewModal } from '@/modules/dashboard/questions/components/QuestionViewModal';
import { QuestionEditor } from '@/modules/dashboard/questions/components/QuestionEditor';

const QuestionManagementView = () => {
    const actions = useQuestionActions();
    const { editor, setEditor, confirmState, setConfirmState, publishConfirm, setPublishConfirm, confirmPublish, viewingQuestion, setViewingQuestion, handleDelete } = actions;
    const listState = useQuestionList(editor !== null);
    const { list, refresh } = listState;

    return (
        <DashboardLayout>
            <PageHeader
                title={t.questions.title}
                subtitle={t.questions.subtitle}
                action={
                    <button type="button" className="btn btn--primary" onClick={() => setEditor({ question: null })}>
                        <Plus size={18} aria-hidden />
                        {t.questions.add}
                    </button>
                }
            />

            {list.error && <LoadError message={list.error.message} onRetry={list.reload} />}

            <QuestionFilters list={listState} />

            <QuestionList list={listState} actions={actions} />

            {editor && <QuestionEditor question={editor.question} onClose={() => setEditor(null)} onSaved={refresh} />}
            {viewingQuestion && <QuestionViewModal question={viewingQuestion} onClose={() => setViewingQuestion(null)} />}

            <ConfirmModal
                isOpen={confirmState.open}
                onClose={() => setConfirmState({ open: false, id: null })}
                onConfirm={() => confirmState.id !== null && handleDelete(confirmState.id, refresh)}
                title={t.questions.deleteTitle}
                message={t.questions.deleteText}
                confirmText={t.questions.deleteTitle}
                cancelText={t.common.cancel}
            />

            <ConfirmModal
                isOpen={publishConfirm !== null}
                onClose={() => setPublishConfirm(null)}
                onConfirm={() => confirmPublish(refresh)}
                title={t.questions.publishTitle}
                message={t.questions.publishText}
                confirmText={t.questions.publishConfirm}
                cancelText={t.common.cancel}
            />
        </DashboardLayout>
    );
};

export default QuestionManagementView;
