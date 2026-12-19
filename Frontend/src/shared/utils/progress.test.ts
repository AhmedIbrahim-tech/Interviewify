import { describe, expect, it } from 'vitest';
import { needsReview, parseProgress, rateQuestion, readProgress, rememberQuestion } from '@/shared/utils/progress';
import { reviewIds } from '@/shared/utils/questionBank';

describe('progress', () => {
    it('ignores damaged storage and unknown ratings', () => {
        expect(parseProgress('not json').ratings).toEqual({});
        expect(parseProgress('{"ratings":{"1":"known","2":"great"},"lastQuestionId":5}'))
            .toEqual({ ratings: { '1': 'known' }, lastQuestionId: undefined });
    });

    it('stores, changes and removes a rating', () => {
        rateQuestion(1, 'missed');
        rateQuestion(2, 'unsure');
        rateQuestion(3, 'known');
        rememberQuestion(3);
        expect(reviewIds(readProgress())).toEqual([1, 2]);
        rateQuestion(1, null);
        expect(readProgress()).toEqual({ ratings: { '2': 'unsure', '3': 'known' }, lastQuestionId: '3' });
    });

    it('reviews only unsure and missed', () => {
        expect([undefined, 'known', 'unsure', 'missed'].map((r) => needsReview(r as never))).toEqual([false, false, true, true]);
    });
});
