/**
 * What each form sends. On update the API leaves absent fields alone and clears on an empty string,
 * so an emptied field is sent as "" and the version the form loaded goes back with it.
 */
import type { QuestionLevel } from '@/shared/constants/questionLevels';
import type { Category, SubCategory, UpdateCategoryPayload, UpdateModulePayload } from '@/shared/types/category';
import type { CreateQuestionDto, Question, UpdateQuestionDto } from '@/shared/types/question';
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

export interface QuestionForm {
    title: string;
    titleAr: string;
    answer: string;
    answerAr: string;
    categoryId: string;
    subCategoryId: string;
    level: QuestionLevel;
    isActive: boolean;
}

export const toQuestionForm = (q: Question): QuestionForm => ({
    title: q.title,
    titleAr: q.titleAr ?? '',
    answer: q.answer ?? '',
    answerAr: q.answerAr ?? '',
    categoryId: String(q.categoryId),
    subCategoryId: String(q.subCategoryId),
    level: q.level ?? 'Junior',
    isActive: q.isActive,
});

export const questionCreate = (form: QuestionForm): CreateQuestionDto => ({
    ...form,
    categoryId: Number(form.categoryId),
    subCategoryId: Number(form.subCategoryId),
});

/** `loaded` is the full record: the editor never opens without it, so no answer is sent that was not read. */
export const questionUpdate = (form: QuestionForm, loaded: Question): UpdateQuestionDto => ({
    ...questionCreate(form),
    version: loaded.version,
});
