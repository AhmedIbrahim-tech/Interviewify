import { t } from '@/i18n/ar/dashboard';
import { useEffect, useRef, useState } from 'react';
import { questionService } from '@/services/questionService';
import { notify } from '@/lib/notify';
import type { Question } from '@/types/question';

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
        let cancelled = false;
        const failed = () => {
            if (cancelled) return;
            notify.error(t.questions.detailFailed);
            fail.current();
        };
        questionService.getQuestionById(id)
            .then((res) => {
                if (cancelled) return;
                if (res.isSuccess && res.data) setDetail(res.data);
                else failed();
            })
            .catch(failed);
        return () => { cancelled = true; };
    }, [id]);

    return detail;
}
