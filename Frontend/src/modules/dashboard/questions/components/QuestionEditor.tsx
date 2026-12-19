"use client";

import React, { useRef, useState } from 'react';
import { Dialog } from '@/shared/components/ui/Dialog';
import { LookupSelect } from '@/shared/components/LookupSelect';
import { CustomSelect } from '@/shared/components/CustomSelect';
import { AnswerContent } from '@/shared/components/AnswerContent';
import { QUESTION_LEVELS } from '@/shared/constants/questionLevels';
import type { QuestionLevel } from '@/shared/constants/questionLevels';
import { useAppSelector } from '@/store/hooks';
import { toApiError, unwrap } from '@/lib/api/errors';
import { questionCreate, questionUpdate, toQuestionExampleForm, toQuestionForm, toQuestionReferenceForm, type QuestionExampleForm, type QuestionForm as FormData, type QuestionReferenceForm } from '@/shared/utils/formPayloads';
import { questionService } from '@/shared/services/question.service';
import { FieldError, invalidProps } from '@/shared/components/FieldError';
import { notify } from '@/shared/utils/notify';
import type { Question } from '@/shared/types/question';
import { useQuestionDetail } from '@/modules/dashboard/questions/hooks/useQuestionDetail';
import { Skeletons } from '@/shared/components/states';
import { arabicValidity } from '@/shared/utils/validity';
import { QuestionExamplesEditor } from '@/modules/dashboard/questions/components/QuestionExamplesEditor';
import { QuestionReferencesEditor } from '@/modules/dashboard/questions/components/QuestionReferencesEditor';
import { t, bidiSafe } from '@/i18n/ar/dashboard';

const SNIPPETS = [
    { label: t.questions.code, name: t.questions.codeBlock, text: '\n```\n\n```\n' },
    { label: bidiSafe('C#'), name: `${t.questions.codeBlock} C#`, text: '\n```csharp\n\n```\n' },
    { label: 'JavaScript', name: `${t.questions.codeBlock} JavaScript`, text: '\n```javascript\n\n```\n' },
];

function AnswerField({ lang, value, onChange, error }: { lang: 'ar'; value: string; onChange: (value: string) => void; error?: string }) {
    const ref = useRef<HTMLTextAreaElement>(null);
    const [preview, setPreview] = useState(false);
    const id = `question-answer-${lang}`;
    const name = t.questions.answerAr;

    const insert = (snippet: string) => {
        const el = ref.current;
        if (!el) return onChange(value + snippet);
        const { selectionStart: start, selectionEnd: end } = el;
        onChange(value.slice(0, start) + snippet + value.slice(end));
        setTimeout(() => { el.focus(); el.setSelectionRange(start + snippet.length, start + snippet.length); }, 0);
    };

    return (
        <div className="field">
            <div className="editor__bar">
                <label className="label" htmlFor={id}>{name} <small>{t.common.optional}</small></label>
                <div className="editor__tools">
                    {SNIPPETS.map((s) => (
                        <button key={s.label} type="button" className="btn btn--sm" aria-label={t.questions.insert(s.name, name)} onClick={() => insert(s.text)}>
                            {s.label}
                        </button>
                    ))}
                    <button type="button" className="btn btn--sm btn--ghost" aria-pressed={preview} onClick={() => setPreview((p) => !p)}>
                        {preview ? t.questions.hidePreview : t.questions.preview}
                    </button>
                </div>
            </div>
            <textarea
                id={id}
                ref={ref}
                className="textarea"
                rows={lang === 'ar' ? 12 : 8}
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                lang={lang}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={lang === 'ar' ? t.questions.answerArPlaceholder : undefined}
                {...invalidProps(error, id)}
            />
            <FieldError field={id} message={error} />
            {preview && (
                <div className="editor__preview">
                    {value.trim() ? <AnswerContent content={value} lang={lang} compact /> : <p className="hint">{t.questions.nothingToPreview}</p>}
                </div>
            )}
        </div>
    );
}

function QuestionFields({ detail, onClose, onSaved, onDirty }: { detail: Question | null; onClose: () => void; onSaved: () => void; onDirty: () => void }) {
    const categories = useAppSelector((state) => state.lookups.categories);
    const [formData, setFormData] = useState<FormData>(() => detail ? toQuestionForm(detail) : {
        titleAr: '',
        answerAr: '',
        categoryId: categories[0]?.value || '',
        subCategoryId: '',
        level: 'Junior',
        isActive: true,
    });
    const [saving, setSaving] = useState(false);
    const [examples, setExamples] = useState<QuestionExampleForm[]>(() => (detail?.examples ?? []).map(toQuestionExampleForm));
    const [examplesDirty, setExamplesDirty] = useState(false);
    const [references, setReferences] = useState<QuestionReferenceForm[]>(() => (detail?.references ?? []).map(toQuestionReferenceForm));
    const [referencesDirty, setReferencesDirty] = useState(false);
    const [error, setError] = useState('');
    const [fields, setFields] = useState<Record<string, string>>({});
    const set = (patch: Partial<FormData>) => {
        onDirty();
        setFormData((prev) => ({ ...prev, ...patch }));
    };
    const handleExamplesChange = (next: QuestionExampleForm[]) => {
        onDirty();
        setExamplesDirty(true);
        setExamples(next);
    };
    const handleReferencesChange = (next: QuestionReferenceForm[]) => {
        onDirty();
        setReferencesDirty(true);
        setReferences(next);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.categoryId || !formData.subCategoryId) {
            setError(t.questions.chooseModule);
            return;
        }
        setError('');
        setFields({});
        setSaving(true);
        try {
            await unwrap(
                detail
                    ? questionService.update(
                        Number(detail.id),
                        questionUpdate(
                            formData,
                            detail,
                            examplesDirty ? examples : undefined,
                            referencesDirty ? references : undefined,
                        ),
                    )
                    : questionService.create(questionCreate(formData, examples, references)),
                t.questions.saveFailed,
            );
            notify.success(detail ? t.questions.updated : t.questions.created_);
            onSaved();
            onClose();
        } catch (failure) {
            const { message, fieldErrors } = toApiError(failure, t.questions.saveFailed);
            setError(message);
            setFields(fieldErrors);
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="dialog__form" onSubmit={handleSubmit}>
            <div className="dialog__body">
                <div className="form-grid">
                    <LookupSelect
                        type="categories"
                        label={t.questions.category}
                        value={formData.categoryId}
                        onChange={(val) => set({ categoryId: val.toString(), subCategoryId: '' })}
                        placeholder={t.questions.selectCategory}
                    />
                    <LookupSelect
                        type="subCategories"
                        label={t.questions.module}
                        parentId={Number(formData.categoryId)}
                        value={formData.subCategoryId}
                        onChange={(val) => set({ subCategoryId: val.toString() })}
                        disabled={!formData.categoryId}
                        placeholder={t.questions.selectModule}
                    />
                    <CustomSelect label={t.questions.level} options={QUESTION_LEVELS} value={formData.level} onChange={(val) => set({ level: val as QuestionLevel })} />
                </div>
                <FieldError field="question-category" message={fields.categoryId} />
                <FieldError field="question-module" message={fields.subCategoryId} />
                <FieldError field="question-level" message={fields.level} />
                <div className="field">
                    <label className="label" htmlFor="question-title-ar">{t.questions.titleAr}</label>
                    <input id="question-title-ar" className="input" required {...arabicValidity} dir="rtl" lang="ar" value={formData.titleAr} onChange={(e) => set({ titleAr: e.target.value })} placeholder={t.questions.titleArPlaceholder} {...invalidProps(fields.titleAr, 'question-title-ar')} />
                    <FieldError field="question-title-ar" message={fields.titleAr} />
                </div>
                <AnswerField lang="ar" error={fields.answerAr} value={formData.answerAr} onChange={(answerAr) => set({ answerAr })} />
                <QuestionExamplesEditor examples={examples} onChange={handleExamplesChange} />
                <QuestionReferencesEditor references={references} onChange={handleReferencesChange} />
                <label className="switch">
                    <input type="checkbox" role="switch" checked={formData.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
                    <span>
                        <span className="block font-extrabold">{t.questions.published}</span>
                        <span className="hint">{formData.isActive ? t.questions.visible : t.questions.savedAsDraft}</span>
                    </span>
                </label>
                {error && <p className="alert" role="alert">{error}</p>}
            </div>
            <div className="dialog__foot">
                <button type="button" className="btn" onClick={onClose}>{t.common.cancel}</button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? t.common.saving : detail ? t.questions.save : t.questions.create}
                </button>
            </div>
        </form>
    );
}

/** Drawer for creating (question = null) or editing a question. */
export function QuestionEditor({ question, onClose, onSaved }: { question: Question | null; onClose: () => void; onSaved: () => void }) {
    const detail = useQuestionDetail(question ? Number(question.id) : null, onClose);
    const dirtyRef = useRef(false);
    const handleClose = () => {
        if (!dirtyRef.current || window.confirm(t.common.discardChanges)) onClose();
    };

    return (
        <Dialog open onClose={handleClose} variant="drawer" wide title={question ? t.questions.editTitle : t.questions.newTitle} description={t.questions.editorHelp}>
            {question && !detail ? (
                <div className="dialog__body">
                    <Skeletons rows={5} label={t.questions.loadingQuestion} />
                </div>
            ) : (
                <QuestionFields detail={detail} onClose={handleClose} onSaved={onSaved} onDirty={() => { dirtyRef.current = true; }} />
            )}
        </Dialog>
    );
}
