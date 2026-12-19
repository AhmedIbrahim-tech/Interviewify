import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PracticeView } from '@/modules/practice/views/PracticeView';
import { practice as t, ratingLabels } from '@/i18n/ar/study';
import { rateQuestion, readProgress } from '@/shared/utils/progress';
import { questionService } from '@/shared/services/question.service';
import { ok, page, question } from '@/test/fixtures';

let set = 'module:2';
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams({ set }) }));

describe('practice session', () => {
    it('reveals, rates, skips, summarises and repeats the weak ones', async () => {
        set = 'module:2';
        vi.spyOn(questionService, 'getBySubCategory').mockResolvedValue(ok([question(1), question(2), question(3)]));
        render(<PracticeView />);

        expect(await screen.findByRole('heading', { name: 'السؤال رقم 1' })).toBeTruthy();
        expect(screen.queryByText('الإجابة 1')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: t.reveal }));
        expect(screen.getByText('الإجابة 1')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: ratingLabels.missed }));

        // Keyboard: space reveals, then the digit key rates (read by position, not by layout).
        fireEvent.keyDown(window, { key: ' ' });
        fireEvent.keyDown(window, { key: '١', code: 'Digit1' });
        fireEvent.click(screen.getByRole('button', { name: t.skip }));

        expect(screen.getByRole('heading', { name: t.doneTitle })).toBeTruthy();
        expect(readProgress().ratings).toEqual({ '1': 'missed', '2': 'known' });

        fireEvent.click(screen.getByRole('button', { name: /أعد التدريب على/ }));
        expect(screen.getByRole('heading', { name: 'السؤال رقم 1' })).toBeTruthy();
        expect(screen.getByText(t.position(1, 1))).toBeTruthy();

        // Restart goes back to the whole set, not just the repeated part.
        fireEvent.click(screen.getByRole('button', { name: t.skip }));
        fireEvent.click(screen.getByRole('button', { name: t.restart }));
        expect(screen.getByText(t.position(1, 3))).toBeTruthy();
    });

    it('keeps a review session as it started while ratings change', async () => {
        set = 'review';
        rateQuestion(7, 'missed');
        rateQuestion(8, 'unsure');
        const getPaged = vi.spyOn(questionService, 'getPaged').mockResolvedValue(page([question(7), question(8)]));
        render(<PracticeView />);

        await screen.findByRole('heading', { name: 'السؤال رقم 7' });
        fireEvent.click(screen.getByRole('button', { name: t.reveal }));
        fireEvent.click(screen.getByRole('button', { name: ratingLabels.known }));
        expect(screen.getByRole('heading', { name: 'السؤال رقم 8' })).toBeTruthy();
        expect(screen.getByText(t.position(2, 2))).toBeTruthy();
        expect(getPaged).toHaveBeenCalledTimes(1);
        expect(getPaged.mock.calls[0][0]).toMatchObject({ ids: [7, 8], includeAnswers: true });
    });
});
