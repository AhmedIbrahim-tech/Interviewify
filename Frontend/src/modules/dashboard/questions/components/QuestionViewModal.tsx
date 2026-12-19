"use client";

import React from "react";
import { t, formatDate, bidiSafe } from "@/i18n/ar/dashboard";
import { Dialog } from "@/shared/components/ui/Dialog";
import { Question } from "@/shared/types/question";
import { QuestionExamplesAccordion } from "@/shared/components/QuestionExamplesAccordion";
import { QuestionReferencesList } from "@/shared/components/QuestionReferencesList";
import { AnswerContent } from "@/shared/components/AnswerContent";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { LevelBadge } from "@/shared/components/LevelBadge";
import { useQuestionDetail } from "@/modules/dashboard/questions/hooks/useQuestionDetail";
import { Skeletons } from "@/shared/components/states";

export function QuestionViewModal({ question, onClose }: { question: Question; onClose: () => void }) {
  const detail = useQuestionDetail(Number(question.id), onClose);
  const titleAr = question.titleAr?.trim();

  return (
    <Dialog open onClose={onClose} wide title={<span dir="auto">{bidiSafe(titleAr || 'سؤال دون عنوان')}</span>}>
      <div className="dialog__body">
        <div className="tags">
          <LevelBadge level={question.level} />
          {!question.isActive && <StatusBadge label={t.status.draft} variant="warning" />}
          <span className="chip chip--muted" dir="auto">{question.categoryName}</span>
          <span className="chip chip--muted" dir="auto">{question.subCategoryName}</span>
          <span className="hint">{t.questions.createdOn(formatDate(question.createdAt))}</span>
        </div>

        {!detail ? (
          <Skeletons rows={3} label={t.questions.loadingAnswer} />
        ) : (
          <>
            <div className="panel panel__body">
              {detail.answerAr?.trim()
                ? <AnswerContent content={detail.answerAr} lang="ar" />
                : <p className="hint">{t.questions.noArabicAnswer}</p>}
            </div>
            {detail.examples && <QuestionExamplesAccordion key={detail.id} examples={detail.examples} />}
            {detail.references && detail.references.length > 0 && <QuestionReferencesList references={detail.references} />}

          </>
        )}
      </div>
      <div className="dialog__foot">
        <button type="button" className="btn" onClick={onClose}>{t.common.close}</button>
      </div>
    </Dialog>
  );
}
