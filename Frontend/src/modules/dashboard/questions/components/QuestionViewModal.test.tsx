import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QuestionViewModal } from './QuestionViewModal';
import { question, ok } from '@/test/fixtures';
import { questionService } from '@/shared/services/question.service';

afterEach(() => vi.restoreAllMocks());
describe('question details examples', () => {
    it.each([true, false])('renders ordered examples for published=%s without original English', async isActive => {
        const detail = question(11, { isActive, title: 'PRIVATE ENGLISH TITLE', answer: 'PRIVATE ENGLISH ANSWER', examples: [
            { id: 2, questionId: 11, title: 'مثال ثان', explanation: 'شرح ثان', displayOrder: 2, type: 'PracticalExample' },
            { id: 1, questionId: 11, title: 'مثال أول', explanation: 'شرح أول', code: 'int value = 42;', language: 'csharp', displayOrder: 1, type: 'CodeExample' },
        ] });
        vi.spyOn(questionService, 'getById').mockResolvedValue(ok(detail));
        render(<QuestionViewModal question={detail} onClose={vi.fn()} />);
        const heading = await screen.findByRole('heading', { name: 'أمثلة تطبيقية' });
        const toggles = screen.getAllByRole('button', { name: /مثال (أول|ثان)/ });
        expect(toggles[0].textContent).toContain('مثال أول');
        expect(screen.queryByText('PRIVATE ENGLISH TITLE')).toBeNull();
        expect(screen.queryByText('PRIVATE ENGLISH ANSWER')).toBeNull();
        expect(screen.getByRole('button', { name: 'نسخ الكود' })).toBeTruthy();
        expect(heading.closest('dialog')?.textContent).toContain('شرح أول');
        fireEvent.click(toggles[1]);
        expect(screen.getByText('شرح ثان')).toBeTruthy();
    });
    it('omits empty examples', async () => {
        vi.spyOn(questionService, 'getById').mockResolvedValue(ok(question(12, { examples: [] })));
        render(<QuestionViewModal question={question(12)} onClose={vi.fn()} />);
        await screen.findByText('الإجابة 12');
        expect(screen.queryByRole('heading', { name: 'أمثلة تطبيقية' })).toBeNull();
    });
});
