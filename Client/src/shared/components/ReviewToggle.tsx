"use client";

import React from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { study as t } from "@/i18n/ar/study";
import { needsReview, rateQuestion, useProgress } from "@/shared/utils/progress";

/** Puts a question on the review list, or takes it off. */
export function ReviewToggle({ questionId }: { questionId: number | string }) {
  const due = needsReview(useProgress().ratings[String(questionId)]);
  const Icon = due ? BookmarkCheck : Bookmark;
  return (
    <button type="button" className={`btn btn--sm ${due ? "btn--sun" : ""}`} onClick={() => rateQuestion(questionId, due ? null : "unsure")}>
      <Icon size={16} aria-hidden /> {due ? t.inReview : t.addToReview}
    </button>
  );
}
