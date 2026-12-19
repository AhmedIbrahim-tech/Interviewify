import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnswerContent } from './AnswerContent';
import { common } from '@/i18n/ar/common';

afterEach(() => vi.unstubAllGlobals());
describe('code copying', () => {
    it('reports unavailable clipboard instead of claiming success', async () => {
        vi.stubGlobal('navigator', {});
        render(<AnswerContent content={'```csharp\nint n = 42;\n```'} />);
        fireEvent.click(screen.getByRole('button', { name: common.copyCode }));
        expect(await screen.findByRole('button', { name: common.copyFailed })).toBeTruthy();
        expect(screen.queryByText(common.copied)).toBeNull();
    });
    it('copies original code text with highlighting enabled', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', { clipboard: { writeText } });
        render(<AnswerContent content={'```csharp\nint n = 42;\n```'} />);
        fireEvent.click(screen.getByRole('button', { name: common.copyCode }));
        expect(await screen.findByRole('button', { name: common.copied })).toBeTruthy();
        expect(writeText).toHaveBeenCalledWith('int n = 42;');
    });
    it('reports clipboard rejection', async () => {
        vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
        render(<AnswerContent content={'```csharp\nint n = 42;\n```'} />);
        fireEvent.click(screen.getByRole('button', { name: common.copyCode }));
        expect(await screen.findByRole('button', { name: common.copyFailed })).toBeTruthy();
    });
});
