import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useUserActions } from '@/modules/dashboard/users/hooks/useUserActions';
import { userService } from '@/modules/dashboard/users/services/user.service';
import type { User } from '@/shared/types/user';
import { ok } from '@/test/fixtures';

const makeUser = (status: 'Active' | 'Inactive'): User => ({
    id: 7,
    fullName: 'أحمد',
    email: 'ahmed@interviewify.local',
    role: 'User',
    status,
});

describe('useUserActions', () => {
    it('asks for confirmation before suspending an active user, and activates directly', async () => {
        const toggle = vi.spyOn(userService, 'toggleStatus').mockResolvedValue(ok(makeUser('Inactive')));
        const refresh = vi.fn();
        const { result } = renderHook(() => useUserActions(refresh));

        await act(async () => {
            await result.current.toggleStatus(makeUser('Active'));
        });
        expect(toggle).not.toHaveBeenCalled();
        expect(result.current.suspendConfirm?.id).toBe(7);

        await act(async () => {
            await result.current.confirmSuspend();
        });
        expect(toggle).toHaveBeenCalledWith(7);
        expect(refresh).toHaveBeenCalledTimes(1);

        await act(async () => {
            await result.current.toggleStatus(makeUser('Inactive'));
        });
        expect(toggle).toHaveBeenCalledWith(7);
        expect(refresh).toHaveBeenCalledTimes(2);
    });
});
