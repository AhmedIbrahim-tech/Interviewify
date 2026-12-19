"use client";

import React, { useId, useState } from "react";
import { AlertTriangle, Briefcase, ChevronDown, Code2, Lightbulb } from "lucide-react";
import type { QuestionExample, QuestionExampleType } from "@/shared/types/question";
import { AnswerContent } from "@/shared/components/AnswerContent";
import { bidi } from "@/shared/utils/bidi";
import { formatExamplesCount } from "@/shared/utils/arabicPlural";
import { reader as t } from "@/i18n/ar/public";

const TYPE_META: Record<QuestionExampleType, { label: string; tone: string; Icon: React.ComponentType<{ size?: number; "aria-hidden"?: boolean }> }> = {
  PracticalExample: { label: t.exampleTypes.PracticalExample, tone: "chip--mint", Icon: Lightbulb },
  CodeExample: { label: t.exampleTypes.CodeExample, tone: "chip--sun", Icon: Code2 },
  RealWorldScenario: { label: t.exampleTypes.RealWorldScenario, tone: "chip--lime", Icon: Briefcase },
  CommonMistakes: { label: t.exampleTypes.CommonMistakes, tone: "chip--coral", Icon: AlertTriangle },
};

interface QuestionExamplesAccordionProps {
  examples: QuestionExample[];
}

export function QuestionExamplesAccordion({ examples }: QuestionExamplesAccordionProps) {
  const instanceId = useId();
  const ordered = [...examples].sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id);
  const [openIds, setOpenIds] = useState<Record<number, boolean>>(() =>
    ordered[0] ? { [ordered[0].id]: true } : {},
  );

  if (examples.length === 0) return null;

  const toggle = (id: number) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="doc-examples" aria-labelledby={`${instanceId}-title`}>
      <div className="doc-examples__head">
        <h2 id={`${instanceId}-title`} className="doc-article__heading">{t.practicalExamples}</h2>
        <span className="chip chip--muted tabular-nums">{formatExamplesCount(examples.length)}</span>
      </div>

      <div className="accordion">
        {ordered.map((ex, index) => {
          const isOpen = !!openIds[ex.id];
          const meta = TYPE_META[ex.type] ?? TYPE_META.PracticalExample;
          const TypeIcon = meta.Icon;
          const panelId = `${instanceId}-panel-${ex.id}`;
          const triggerId = `${instanceId}-trigger-${ex.id}`;
          const codeMarkdown = ex.code?.trim()
            ? `\`\`\`${ex.language?.trim() || ""}\n${ex.code}\n\`\`\``
            : null;

          return (
            <div key={ex.id} className={`accordion__item ${isOpen ? "accordion__item--open" : ""}`}>
              <h3 className="accordion__heading">
                <button
                  id={triggerId}
                  type="button"
                  className="accordion__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(ex.id)}
                >
                  <span className="accordion__num tabular-nums" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                  <span className="accordion__title">{bidi(ex.title)}</span>
                  <span className={`chip ${meta.tone} accordion__type`}>
                    <TypeIcon size={13} aria-hidden />
                    <span>{meta.label}</span>
                  </span>
                  <ChevronDown size={18} className="accordion__chevron" aria-hidden />
                </button>
              </h3>

              {isOpen && (
                <div id={panelId} role="region" aria-labelledby={triggerId} className="accordion__panel">
                  <AnswerContent content={ex.explanation} lang="ar" />
                  {codeMarkdown && (
                    <div className="accordion__code">
                      <AnswerContent content={codeMarkdown} lang="en" />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
