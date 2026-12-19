import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useQuestionActions } from '@/modules/dashboard/questions/hooks/useQuestionActions';
import { questionService } from '@/shared/services/question.service';
import { ok, question } from '@/test/fixtures';

describe('useQuestionActions', () => {
    it('asks for confirmation before publishing a draft, and unpublishes directly', async () => {
        const toggle = vi.spyOn(questionService, 'toggleStatus').mockResolvedValue(ok(question(1)));
        const refresh = vi.fn();
        const { result } = renderHook(() => useQuestionActions());

        const draft = question(1, { isActive: false });
        await act(async () => {
            await result.current.handleToggleStatus(draft, refresh);
        });
        expect(toggle).not.toHaveBeenCalled();
        expect(result.current.publishConfirm?.id).toBe(1);

        await act(async () => {
            await result.current.confirmPublish(refresh);
        });
        expect(toggle).toHaveBeenCalledWith(1);
        expect(refresh).toHaveBeenCalledTimes(1);

        const published = question(2, { isActive: true });
        await act(async () => {
            await result.current.handleToggleStatus(published, refresh);
        });
        expect(toggle).toHaveBeenCalledWith(2);
        expect(refresh).toHaveBeenCalledTimes(2);
    });
});
