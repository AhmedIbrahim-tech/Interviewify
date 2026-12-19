'use client';

import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { QuestionReferenceForm } from '@/shared/utils/formPayloads';

interface QuestionReferencesEditorProps {
    references: QuestionReferenceForm[];
    onChange: (next: QuestionReferenceForm[]) => void;
}

export function QuestionReferencesEditor({ references, onChange }: QuestionReferencesEditorProps) {
    const addReference = () => {
        onChange([
            ...references,
            {
                key: `new-${Date.now()}-${references.length}`,
                title: '',
                url: '',
                displayOrder: references.length + 1,
            },
        ]);
    };

    const updateItem = (index: number, patch: Partial<QuestionReferenceForm>) => {
        onChange(references.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    };

    const moveItem = (index: number, delta: -1 | 1) => {
        const target = index + delta;
        if (target < 0 || target >= references.length) return;
        const next = [...references];
        const [moved] = next.splice(index, 1);
        next.splice(target, 0, moved);
        onChange(next.map((item, i) => ({ ...item, displayOrder: i + 1 })));
    };

    const removeItem = (index: number) => {
        onChange(references.filter((_, i) => i !== index).map((item, i) => ({ ...item, displayOrder: i + 1 })));
    };

    return (
        <div className="examples-editor">
            <div className="editor__bar">
                <span className="label">المصادر والمراجع <small>(اختياري)</small></span>
                <button type="button" className="btn btn--sm" onClick={addReference}>
                    <Plus size={15} aria-hidden /> إضافة مرجع
                </button>
            </div>

            {references.length > 0 && (
                <div className="examples-editor__list">
                    {references.map((item, index) => (
                        <div key={item.key} className="examples-editor__card">
                            <div className="examples-editor__head">
                                <strong>مرجع #{index + 1}</strong>
                                <div className="examples-editor__actions">
                                    <button type="button" className="icon-btn" onClick={() => moveItem(index, -1)} disabled={index === 0} aria-label="نقل للأعلى" title="نقل للأعلى">
                                        <ArrowUp size={15} />
                                    </button>
                                    <button type="button" className="icon-btn" onClick={() => moveItem(index, 1)} disabled={index === references.length - 1} aria-label="نقل للأسفل" title="نقل للأسفل">
                                        <ArrowDown size={15} />
                                    </button>
                                    <button type="button" className="icon-btn icon-btn--danger" onClick={() => removeItem(index)} aria-label="حذف المرجع" title="حذف المرجع">
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>

                            <div className="form-grid">
                                <div className="field">
                                    <label className="label" htmlFor={`ref-title-${index}`}>عنوان المرجع</label>
                                    <input
                                        id={`ref-title-${index}`}
                                        className="input"
                                        required
                                        maxLength={300}
                                        value={item.title}
                                        onChange={(e) => updateItem(index, { title: e.target.value })}
                                        placeholder="مثال: Angular Components Guide"
                                    />
                                </div>
                                <div className="field">
                                    <label className="label" htmlFor={`ref-url-${index}`}>الرابط (HTTP/HTTPS)</label>
                                    <input
                                        id={`ref-url-${index}`}
                                        className="input"
                                        type="url"
                                        required
                                        maxLength={1000}
                                        dir="ltr"
                                        value={item.url}
                                        onChange={(e) => updateItem(index, { url: e.target.value })}
                                        placeholder="https://angular.dev/guide/components"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
