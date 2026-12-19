import type { QuestionLevel } from '@/shared/constants/questionLevels';

export type QuestionExampleType = 'PracticalExample' | 'CodeExample' | 'RealWorldScenario' | 'CommonMistakes';

export interface QuestionReference {
    id: number;
    questionId: number;
    title: string;
    url: string;
    displayOrder: number;
}

export interface QuestionReferenceInput {
    id?: number;
    title: string;
    url: string;
    displayOrder: number;
}

export interface QuestionExample {
    id: number;
    questionId: number;
    title: string;
    explanation: string;
    code?: string | null;
    language?: string | null;
    type: QuestionExampleType;
    displayOrder: number;
}

export interface QuestionExampleInput {
    id?: number;
    title: string;
    explanation: string;
    code?: string | null;
    language?: string | null;
    type: QuestionExampleType;
    displayOrder: number;
}

/** Lightweight question for lists. */
export interface QuestionListItem {
    id: number | string;
    title: string;
    titleAr?: string | null;
    categoryId: number;
    subCategoryId: number;
    level?: QuestionLevel | null;
    isActive: boolean;
    createdAt: string;
    categoryName?: string;
    subCategoryName?: string;
    /** Only when the list was asked for with includeAnswers. */
    answer?: string | null;
    answerAr?: string | null;
    examplesCount?: number;
    displayOrder?: number | null;
}

/** id is number from API; route params may be string. */
export interface Question {
    id: number | string;
    /** Question title (English). */
    title: string;
    /** Question title (Arabic). Optional. */
    titleAr?: string | null;
    /** Answer in English. May contain Markdown. */
    answer: string;
    /** Answer in Arabic. Optional. May contain Markdown. */
    answerAr?: string | null;
    categoryId: number;
    subCategoryId: number;
    /** Seniority / difficulty level. */
    level?: QuestionLevel | null;
    isActive: boolean;
    createdAt: string;
    categoryName?: string;
    subCategoryName?: string;
    /** Send back on update; a stale one is refused. */
    version?: string | null;
    examplesCount?: number;
    /** Position in a category with a fixed reading order. */
    displayOrder?: number | null;
    examples?: QuestionExample[];
    references?: QuestionReference[];
}

export interface QuestionsQuery {
    categoryId?: number;
    subCategoryId?: number;
    /** QuestionLevel enum number, 0 (Fresh) to 3 (Senior). */
    level?: number;
    isActive?: boolean;
    /** Leaves out hidden categories, for the public bank when an admin browses it. */
    publicOnly?: boolean;
    search?: string;
    ids?: number[];
    includeAnswers?: boolean;
    sortBy?: 'CreatedAt' | 'Title' | 'Level' | 'Status' | 'ReadingOrder';
    sortDescending?: boolean;
    page?: number;
    pageSize?: number;
}

export interface QuestionStatusCounts {
    total: number;
    published: number;
    drafts: number;
}

export interface CreateQuestionDto {
    titleAr?: string;
    answerAr?: string;
    categoryId: number;
    subCategoryId: number;
    level: QuestionLevel;
    isActive?: boolean;
    examples?: QuestionExampleInput[];
}

/** Update semantics: an absent field is left as it is, an empty string clears it. */
export interface UpdateQuestionDto {
    titleAr?: string;
    answerAr?: string;
    categoryId?: number;
    subCategoryId?: number;
    level?: QuestionLevel;
    isActive?: boolean;
    version?: string | null;
}
