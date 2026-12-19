import { describe, expect, it } from 'vitest';
import { categoryUpdate, moduleUpdate, questionUpdate, toCategoryForm, toQuestionForm, toUserForm, userUpdate } from '@/shared/utils/formPayloads';
import { question } from '@/test/fixtures';

describe('update payloads', () => {
    it('sends an emptied description as "" and keeps order and version', () => {
        const loaded = { id: 1, name: 'C#', description: 'old', isActive: false, displayOrder: 4, subCategories: [], version: 'A' };
        expect(categoryUpdate({ ...toCategoryForm(loaded), description: '' }, loaded))
            .toEqual({ name: 'C#', description: '', isActive: false, displayOrder: 4, version: 'A' });
        expect(moduleUpdate('LINQ', { id: 2, name: 'x', categoryId: 1, displayOrder: 3, version: 'B' }))
            .toEqual({ name: 'LINQ', displayOrder: 3, version: 'B' });
    });

    it('never sends the password and preserves the picture', () => {
        const loaded = { id: 1, fullName: 'A', email: 'a@b.co', role: 'User', status: 'Active', profilePicture: '/uploads/a.png', version: 'C' };
        const payload = userUpdate(toUserForm(loaded), loaded);
        expect(payload).toEqual({ fullName: 'A', email: 'a@b.co', role: 'User', profilePicture: '/uploads/a.png', version: 'C' });
    });

    it('round-trips a question without losing answers, and clears with ""', () => {
        const loaded = question(9, { titleAr: null, answerAr: null });
        const payload = questionUpdate(toQuestionForm(loaded), loaded);
        expect(payload).toMatchObject({ titleAr: '', answerAr: '', version: 'V1' });
        expect(payload).not.toHaveProperty("title");
        expect(payload).not.toHaveProperty("answer");
        expect(payload).not.toHaveProperty("title");
        expect(payload).not.toHaveProperty("answer");
        expect(Object.values(payload)).not.toContain(null);
    });
});
