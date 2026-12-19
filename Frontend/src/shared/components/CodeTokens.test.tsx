import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CodeTokens } from './CodeTokens';

describe('CodeTokens', () => {
    it('preserves code text and safely highlights tokens', () => {
        const source = 'int value = 42; // <script>alert(1)</script>\nstring label = "hello";';
        const { container } = render(<code><CodeTokens text={source} /></code>);
        expect(container.textContent).toBe(source);
        expect(container.querySelector('script')).toBeNull();
        expect(container.querySelector('.code-token--keyword')?.textContent).toBe('int');
        expect(container.querySelector('.code-token--number')?.textContent).toBe('42');
        expect(container.querySelector('.code-token--string')?.textContent).toBe('"hello"');
    });
});
