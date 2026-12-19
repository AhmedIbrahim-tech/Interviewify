"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import type { QuestionExampleType } from "@/shared/types/question";
import type { QuestionExampleForm } from "@/shared/utils/formPayloads";
import { CustomSelect } from "@/shared/components/CustomSelect";
import { AnswerContent } from "@/shared/components/AnswerContent";
import { t } from "@/i18n/ar/dashboard";

const EXAMPLE_TYPES: { value: QuestionExampleType; label: string }[] = [
  { value: "PracticalExample", label: t.questions.exampleTypes.PracticalExample },
  { value: "CodeExample", label: t.questions.exampleTypes.CodeExample },
  { value: "RealWorldScenario", label: t.questions.exampleTypes.RealWorldScenario },
  { value: "CommonMistakes", label: t.questions.exampleTypes.CommonMistakes },
];

const LANGUAGES = [
  { value: "", label: t.questions.languages.none },
  { value: "csharp", label: t.questions.languages.csharp },
  { value: "sql", label: t.questions.languages.sql },
  { value: "typescript", label: t.questions.languages.typescript },
  { value: "javascript", label: t.questions.languages.javascript },
  { value: "json", label: t.questions.languages.json },
  { value: "bash", label: t.questions.languages.bash },
  { value: "html", label: t.questions.languages.html },
  { value: "css", label: t.questions.languages.css },
];

interface QuestionExamplesEditorProps {
  examples: QuestionExampleForm[];
  onChange: (next: QuestionExampleForm[]) => void;
}

export function QuestionExamplesEditor({ examples, onChange }: QuestionExamplesEditorProps) {
  const [preview, setPreview] = useState(false);

  const add = () => {
    onChange([
      ...examples,
      {
        title: "",
        explanation: "",
        code: "",
        language: "csharp",
        type: "PracticalExample",
        displayOrder: examples.length + 1,
      },
    ]);
  };

  const updateAt = (index: number, patch: Partial<QuestionExampleForm>) => {
    onChange(examples.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= examples.length) return;
    const next = [...examples];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next.map((item, i) => ({ ...item, displayOrder: i + 1 })));
  };

  const remove = (index: number) => {
    if (!window.confirm(t.questions.confirmDeleteExample)) return;
    onChange(
      examples
        .filter((_, i) => i !== index)
        .map((item, i) => ({ ...item, displayOrder: i + 1 })),
    );
  };

  return (
    <section className="examples-editor" aria-labelledby="examples-editor-title">
      <div className="editor__bar">
        <div>
          <h3 id="examples-editor-title" className="source__title">{t.questions.examplesTitle}</h3>
          <p className="hint">{t.questions.examplesHelp}</p>
        </div>
        <div className="editor__tools">
          {examples.length > 0 && (
            <button type="button" className="btn btn--sm btn--ghost" aria-pressed={preview} onClick={() => setPreview((p) => !p)}>
              {preview ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
              <span>{preview ? t.questions.hideExamplesPreview : t.questions.previewExamples}</span>
            </button>
          )}
          <button type="button" className="btn btn--sm" onClick={add}>
            <Plus size={14} aria-hidden />
            <span>{t.questions.addExample}</span>
          </button>
        </div>
      </div>

      {examples.length === 0 ? (
        <p className="hint">{t.questions.noExamplesYet}</p>
      ) : (
        <div className="examples-editor__list">
          {examples.map((ex, index) => (
            <div key={ex.id ?? `new-${index}`} className="examples-editor__card">
              <div className="examples-editor__head">
                <span className="chip chip--muted tabular-nums">#{index + 1}</span>
                <div className="examples-editor__actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={t.questions.moveUp}
                    title={t.questions.moveUp}
                  >
                    <ArrowUp size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => move(index, 1)}
                    disabled={index === examples.length - 1}
                    aria-label={t.questions.moveDown}
                    title={t.questions.moveDown}
                  >
                    <ArrowDown size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => remove(index)}
                    aria-label={t.questions.deleteExample}
                    title={t.questions.deleteExample}
                  >
                    <Trash2 size={15} aria-hidden />
                  </button>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor={`example-title-${index}`}>{t.questions.exampleTitle}</label>
                  <input
                    id={`example-title-${index}`}
                    className="input"
                    required
                    dir="rtl"
                    lang="ar"
                    value={ex.title}
                    onChange={(e) => updateAt(index, { title: e.target.value })}
                    placeholder={t.questions.exampleTitlePlaceholder}
                  />
                </div>
                <CustomSelect
                  label={t.questions.exampleType}
                  options={EXAMPLE_TYPES}
                  value={ex.type}
                  onChange={(val) => updateAt(index, { type: val as QuestionExampleType })}
                />
                <CustomSelect
                  label={t.questions.exampleLanguage}
                  options={LANGUAGES}
                  value={ex.language}
                  onChange={(val) => updateAt(index, { language: String(val) })}
                />
              </div>

              <div className="field">
                <label className="label" htmlFor={`example-explanation-${index}`}>{t.questions.exampleExplanation}</label>
                <textarea
                  id={`example-explanation-${index}`}
                  className="textarea"
                  rows={3}
                  required
                  dir="rtl"
                  lang="ar"
                  value={ex.explanation}
                  onChange={(e) => updateAt(index, { explanation: e.target.value })}
                  placeholder={t.questions.exampleExplanationPlaceholder}
                />
              </div>

              <div className="field">
                <label className="label" htmlFor={`example-code-${index}`}>{t.questions.exampleCode}</label>
                <textarea
                  id={`example-code-${index}`}
                  className="textarea"
                  rows={4}
                  dir="ltr"
                  lang="en"
                  value={ex.code}
                  onChange={(e) => updateAt(index, { code: e.target.value })}
                />
              </div>

              {preview && (
                <div className="editor__preview">
                  <p className="font-extrabold mb-2">{ex.title || t.questions.exampleTitle}</p>
                  {ex.explanation.trim() ? <AnswerContent content={ex.explanation} lang="ar" compact /> : <p className="hint">{t.questions.nothingToPreview}</p>}
                  {ex.code.trim() && (
                    <AnswerContent content={`\`\`\`${ex.language}\n${ex.code}\n\`\`\``} lang="en" compact />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
