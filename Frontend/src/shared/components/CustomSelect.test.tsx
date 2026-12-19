import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CustomSelect } from './CustomSelect';

describe('CustomSelect', () => {
    it('preserves numeric values and ignores disabled options', () => {
        const onChange = vi.fn();
        render(<CustomSelect label="التصنيف" value={1} onChange={onChange}
            options={[{ value: 1, label: 'الأول' }, { value: 2, label: 'الثاني' }, { value: 3, label: 'معطل', disabled: true }]} />);
        const options = screen.getAllByRole('option', { hidden: true });
        fireEvent.click(options[2]);
        expect(onChange).not.toHaveBeenCalled();
        fireEvent.click(options[1]);
        expect(onChange).toHaveBeenCalledWith(2);
    });
    it('exposes validation and disabled trigger state', () => {
        render(<CustomSelect label="التصنيف" value="" options={[]} onChange={vi.fn()} disabled error="اختر التصنيف" />);
        const trigger = screen.getByRole('combobox', { name: 'التصنيف' });
        expect(trigger.getAttribute('aria-invalid')).toBe('true');
        expect(trigger.hasAttribute('disabled')).toBe(true);
        expect(screen.getByRole('alert').textContent).toBe('اختر التصنيف');
    });
    it('supports keyboard navigation and typeahead in short lists', () => {
        render(<CustomSelect label="التقنية" value="" onChange={vi.fn()}
            options={[{ value: 'csharp', label: 'C#' }, { value: 'sql', label: 'SQL' }, { value: 'ef', label: 'EF Core' }]} />);
        const options = screen.getAllByRole('option', { hidden: true });
        const focusSpies = options.map((opt) => vi.spyOn(opt, 'focus'));

        fireEvent.keyDown(options[0], { key: 'ArrowDown' });
        expect(focusSpies[0]).toHaveBeenCalledTimes(1);

        fireEvent.keyDown(options[0], { key: 'End' });
        expect(focusSpies[2]).toHaveBeenCalledTimes(1);

        fireEvent.keyDown(options[0], { key: 's' });
        expect(focusSpies[1]).toHaveBeenCalledTimes(1);
    });
});
