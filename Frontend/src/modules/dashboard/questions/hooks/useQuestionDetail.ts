import { t } from '@/i18n/ar/dashboard';
import { useEffect, useRef, useState } from 'react';
import { questionService } from '@/shared/services/question.service';
import { notify } from '@/shared/utils/notify';
import { toApiError, unwrap } from '@/lib/api/errors';
import type { Question } from '@/shared/types/question';

/**
 * The list endpoint omits answers, so viewing and editing load the full question by id.
 * Returns null while pending. On failure it toasts and calls `onFail`, so nothing is
 * ever shown or saved from the incomplete list item.
 */
export function useQuestionDetail(id: number | null, onFail: () => void) {
    const [detail, setDetail] = useState<Question | null>(null);
    const fail = useRef(onFail);
    useEffect(() => { fail.current = onFail; });

    useEffect(() => {
        if (id === null) return;
        const controller = new AbortController();
        unwrap(questionService.getById(id, controller.signal)).then(
            (question) => { if (!controller.signal.aborted) setDetail(question); },
            (error: unknown) => {
                if (controller.signal.aborted) return;
                notify.error(toApiError(error, t.questions.detailFailed).message);
                fail.current();
            },
        );
        return () => controller.abort();
    }, [id]);

    return detail;
}
