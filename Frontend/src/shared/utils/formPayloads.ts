/**
 * What each form sends. On update the API leaves absent fields alone and clears on an empty string,
 * so an emptied field is sent as "" and the version the form loaded goes back with it.
 */
import type { QuestionLevel } from '@/shared/constants/questionLevels';
import type { Category, SubCategory, UpdateCategoryPayload, UpdateModulePayload } from '@/shared/types/category';
import type { CreateQuestionDto, Question, QuestionExample, QuestionExampleInput, QuestionExampleType, UpdateQuestionDto } from '@/shared/types/question';
import type { UpdateUserDto, User } from '@/shared/types/user';

export interface UserForm {
    fullName: string;
    email: string;
    role: string;
    password: string;
    profilePicture: string;
}

export const emptyUserForm: UserForm = { fullName: '', email: '', role: 'User', password: '', profilePicture: '' };

export const toUserForm = (user: User): UserForm => ({
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    password: '',
    profilePicture: user.profilePicture ?? '',
});

export const userUpdate = (form: UserForm, loaded: User): UpdateUserDto => ({
    fullName: form.fullName,
    email: form.email,
    role: form.role,
    profilePicture: form.profilePicture,
    version: loaded.version,
});

export interface CategoryForm {
    name: string;
    description: string;
    isActive: boolean;
}

export const toCategoryForm = (category: Category): CategoryForm => ({
    name: category.name,
    description: category.description ?? '',
    isActive: category.isActive !== false,
});

export const categoryUpdate = (form: CategoryForm, loaded: Category): UpdateCategoryPayload => ({
    ...form,
    displayOrder: loaded.displayOrder,
    version: loaded.version,
});

export const moduleUpdate = (name: string, loaded: SubCategory): UpdateModulePayload => ({
    name,
    displayOrder: loaded.displayOrder,
    version: loaded.version,
});

export interface QuestionExampleForm {
    id?: number;
    title: string;
    explanation: string;
    code: string;
    language: string;
    type: QuestionExampleType;
    displayOrder: number;
}

export interface QuestionForm {
    titleAr: string;
    answerAr: string;
    categoryId: string;
    subCategoryId: string;
    level: QuestionLevel;
    isActive: boolean;
}

export const toQuestionExampleForm = (ex: QuestionExample, idx = 0): QuestionExampleForm => ({
    id: ex.id,
    title: ex.title,
    explanation: ex.explanation,
    code: ex.code ?? '',
    language: ex.language ?? '',
    type: ex.type,
    displayOrder: ex.displayOrder > 0 ? ex.displayOrder : idx + 1,
});

export const mapExamplesPayload = (examples: QuestionExampleForm[]): QuestionExampleInput[] =>
    examples.map((ex, idx) => ({
        ...(ex.id ? { id: ex.id } : {}),
        title: ex.title,
        explanation: ex.explanation,
        code: ex.code.trim() ? ex.code : null,
        language: ex.language.trim() ? ex.language.trim() : null,
        type: ex.type,
        displayOrder: idx + 1,
    }));

export const toQuestionForm = (q: Question): QuestionForm => ({
    titleAr: q.titleAr ?? '',
    answerAr: q.answerAr ?? '',
    categoryId: String(q.categoryId),
    subCategoryId: String(q.subCategoryId),
    level: q.level ?? 'Junior',
    isActive: q.isActive,
});

export const questionCreate = (form: QuestionForm, examples?: QuestionExampleForm[]): CreateQuestionDto => ({
    titleAr: form.titleAr,
    answerAr: form.answerAr,
    level: form.level,
    isActive: form.isActive,
    categoryId: Number(form.categoryId),
    subCategoryId: Number(form.subCategoryId),
    ...(examples && examples.length > 0 ? { examples: mapExamplesPayload(examples) } : {}),
});

/** `loaded` is the full record: the editor never opens without it, so no answer is sent that was not read. */
export const questionUpdate = (form: QuestionForm, loaded: Question, examples?: QuestionExampleForm[]): UpdateQuestionDto => ({
    ...questionCreate(form),
    version: loaded.version,
    ...(examples !== undefined ? { examples: mapExamplesPayload(examples) } : {}),
});
