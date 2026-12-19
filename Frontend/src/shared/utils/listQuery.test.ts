import { describe, expect, it } from 'vitest';
import api from '@/lib/api/api';
import { bankQuery, patchQuery, readPage, readPageSize, readSort } from '@/shared/utils/listQuery';

const params = (query: string) => new URLSearchParams(query);

describe('list query strings', () => {
    it('goes back to page 1 when a filter or sort changes', () => {
        expect(patchQuery('?q=sql&page=3', { level: 0 })).toBe('?q=sql&level=0');
        expect(patchQuery('?q=sql&page=3', { page: 4 })).toBe('?q=sql&page=4');
        expect(patchQuery('?q=sql&page=3', { page: 1 })).toBe('?q=sql');
        expect(patchQuery('?q=sql&level=1', { q: '  ', level: null })).toBe('');
    });

    it('ignores values the API would refuse', () => {
        const query = params('level=7&categoryId=x&page=-2&size=1000&sort=Password&dir=sideways');
        expect(bankQuery(query)).toMatchObject({ level: undefined, categoryId: undefined, page: 1 });
        expect(readPage(params('page=99999999999'))).toBe(1);
        expect(readPageSize(query)).toBe(10);
        expect(readSort(query, ['Name', 'Email'], 'Name', 'asc')).toEqual({ sortBy: 'Name', direction: 'asc', sortDescending: false });
    });

    it('always asks the public bank for published questions only', () => {
        expect(bankQuery(params('q=linq&level=0&categoryId=2&subCategoryId=5&page=3&isActive=false'))).toMatchObject({
            search: 'linq', level: 0, categoryId: 2, subCategoryId: 5, page: 3, pageSize: 10, isActive: true,
        });
        expect(bankQuery(params('subCategoryId=5'))).toMatchObject({
            categoryId: undefined, subCategoryId: undefined,
        });
    });

    it('repeats array keys and omits undefined ones', () => {
        const uri = api.getUri({ url: '/questions', params: { ids: [1, 2], search: undefined, level: 0 } });
        expect(uri.split('?')[1]).toBe('ids=1&ids=2&level=0');
    });
});
