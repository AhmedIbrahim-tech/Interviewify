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
});
