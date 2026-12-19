import { useState } from 'react';
import { questionService } from '@/shared/services/question.service';
import { unwrap } from '@/lib/api/errors';
import { attempt } from '@/shared/utils/attempt';
import { t } from '@/i18n/ar/dashboard';
import type { Question } from '@/shared/types/question';

/** The editor, viewer and delete/publish dialogs. `refresh` reloads the list. */
export function useQuestionActions() {
    const [editor, setEditor] = useState<{ question: Question | null } | null>(null);
    const [confirmState, setConfirmState] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [publishConfirm, setPublishConfirm] = useState<Question | null>(null);
    const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);

    const handleDelete = async (id: number, refresh: () => void) => {
        setConfirmState({ open: false, id: null });
        if (await attempt(unwrap(questionService.remove(id)), t.questions.deleted, t.questions.deleteFailed)) refresh();
    };

    const runToggleStatus = async (q: Question, refresh: () => void) => {
        const success = q.isActive ? t.questions.nowDraft : t.questions.nowPublished;
        if (await attempt(unwrap(questionService.toggleStatus(Number(q.id))), success, t.questions.toggleFailed)) refresh();
    };

    const handleToggleStatus = async (q: Question, refresh: () => void) => {
        if (!q.isActive) {
            setPublishConfirm(q);
            return;
        }
        await runToggleStatus(q, refresh);
    };

    const confirmPublish = async (refresh: () => void) => {
        const q = publishConfirm;
        setPublishConfirm(null);
        if (q) await runToggleStatus(q, refresh);
    };

    return {
        editor, setEditor,
        confirmState, setConfirmState,
        publishConfirm, setPublishConfirm, confirmPublish,
        viewingQuestion, setViewingQuestion,
        handleDelete, handleToggleStatus,
    };
}

export type QuestionActionsState = ReturnType<typeof useQuestionActions>;
