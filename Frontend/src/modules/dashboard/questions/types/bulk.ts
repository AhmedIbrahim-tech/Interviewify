export type QuestionBulkOperation = 'publish' | 'unpublish' | 'delete' | 'level' | 'topic' | 'move';

export interface BulkOperationResult {
    affected: number;
    /** Selected questions that already had the requested value. */
    unchanged: number;
}

export interface QuestionSelectionItem {
    id: number;
    categoryId: number;
}
