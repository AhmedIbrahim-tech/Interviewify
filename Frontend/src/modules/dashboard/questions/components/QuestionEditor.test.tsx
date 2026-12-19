import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AxiosError, AxiosHeaders } from 'axios';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import { QuestionEditor } from '@/modules/dashboard/questions/components/QuestionEditor';
import { t } from '@/i18n/ar/dashboard';
import lookupService from '@/shared/services/lookup.service';
import { questionService } from '@/shared/services/question.service';
import { store } from '@/store';
import { ok, question } from '@/test/fixtures';

const listRow = question(5, { answer: '', answerAr: '' });
const staleError = () => {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError('409', 'ERR', config, undefined, {
        status: 409, statusText: '', headers: {}, config,
        data: { isSuccess: false, code: 'stale_data', message: 'تم تعديل هذا السجل بعد أن فتحته.' },
    });
};

function open() {
    vi.spyOn(lookupService, 'getCategories').mockResolvedValue(ok([{ value: '1', label: 'C#' }]));
    vi.spyOn(lookupService, 'getSubCategories').mockResolvedValue(ok([{ value: '2', label: 'LINQ' }]));
    vi.spyOn(questionService, 'getById').mockResolvedValue(ok(question(5)));
    const onSaved = vi.fn();
    render(<Provider store={store}><QuestionEditor question={listRow} onClose={() => {}} onSaved={onSaved} /></Provider>);
    return onSaved;
}

describe('question editor', () => {
    it('loads the record first, then sends cleared fields as "" and keeps the rest', async () => {
        const update = vi.spyOn(questionService, 'update').mockResolvedValue(ok(question(5)));
        const onSaved = open();
        expect(screen.queryByRole('button', { name: t.questions.save })).toBeNull();

        const answerAr = await screen.findByDisplayValue('الإجابة 5');
        fireEvent.change(answerAr, { target: { value: '' } });
        fireEvent.click(screen.getByRole('button', { name: t.questions.save }));

        await waitFor(() => expect(onSaved).toHaveBeenCalled());
        expect(update).toHaveBeenCalledWith(5, expect.objectContaining({
            answerAr: '', titleAr: 'السؤال رقم 5', version: 'V1', categoryId: 1, subCategoryId: 2,
        }));
    });

    it('shows the stale message and stays open', async () => {
        vi.spyOn(questionService, 'update').mockRejectedValue(staleError());
        const onSaved = open();
        await screen.findByDisplayValue('الإجابة 5');
        fireEvent.click(screen.getByRole('button', { name: t.questions.save }));
        expect(await screen.findByText('تم تعديل هذا السجل بعد أن فتحته.')).toBeTruthy();
        expect(onSaved).not.toHaveBeenCalled();
    });

    it('asks before discarding unsaved changes on Cancel', async () => {
        vi.spyOn(lookupService, 'getCategories').mockResolvedValue(ok([{ value: '1', label: 'C#' }]));
        vi.spyOn(lookupService, 'getSubCategories').mockResolvedValue(ok([{ value: '2', label: 'LINQ' }]));
        const onClose = vi.fn();
        const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);

        render(<Provider store={store}><QuestionEditor question={null} onClose={onClose} onSaved={() => {}} /></Provider>);
        const titleAr = await screen.findByLabelText(t.questions.titleAr);
        fireEvent.change(titleAr, { target: { value: 'مسودة غير محفوظة' } });

        fireEvent.click(screen.getByRole('button', { name: t.common.cancel }));
        expect(confirmSpy).toHaveBeenCalledWith(t.common.discardChanges);
        expect(onClose).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole('button', { name: t.common.cancel }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('adds, reorders, and deletes examples with confirmation in QuestionEditor', async () => {
        const update = vi.spyOn(questionService, 'update').mockResolvedValue(ok(question(5)));
        const onSaved = open();
        await screen.findByDisplayValue('الإجابة 5');

        fireEvent.click(screen.getByRole('button', { name: t.questions.addExample }));
        fireEvent.click(screen.getByRole('button', { name: t.questions.addExample }));

        const titleInputs = screen.getAllByLabelText(t.questions.exampleTitle);
        const expInputs = screen.getAllByLabelText(t.questions.exampleExplanation);
        fireEvent.change(titleInputs[0], { target: { value: 'مثال أول' } });
        fireEvent.change(expInputs[0], { target: { value: 'شرح أول' } });
        fireEvent.change(titleInputs[1], { target: { value: 'مثال ثانٍ' } });
        fireEvent.change(expInputs[1], { target: { value: 'شرح ثانٍ' } });

        // Move second example up
        const moveUpButtons = screen.getAllByRole('button', { name: t.questions.moveUp });
        fireEvent.click(moveUpButtons[1]);
        expect((screen.getAllByLabelText(t.questions.exampleTitle)[0] as HTMLInputElement).value).toBe('مثال ثانٍ');

        // Delete with confirmation
        vi.spyOn(window, 'confirm').mockReturnValueOnce(true);
        const deleteButtons = screen.getAllByRole('button', { name: t.questions.deleteExample });
        fireEvent.click(deleteButtons[1]);
        expect(screen.getAllByLabelText(t.questions.exampleTitle)).toHaveLength(1);

        fireEvent.click(screen.getByRole('button', { name: t.questions.save }));
        await waitFor(() => expect(onSaved).toHaveBeenCalled());
        expect(update).toHaveBeenCalledWith(5, expect.objectContaining({
            examples: [expect.objectContaining({ title: 'مثال ثانٍ', explanation: 'شرح ثانٍ', displayOrder: 1 })],
        }));
    });
});
