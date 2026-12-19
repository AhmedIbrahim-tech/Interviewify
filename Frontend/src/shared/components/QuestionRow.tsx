import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LevelBadge } from "@/shared/components/LevelBadge";
import type { QuestionLevel } from "@/shared/constants/questionLevels";
import { questionTitle } from "@/shared/utils/content";
import { bidi } from "@/shared/utils/bidi";

interface QuestionRowProps {
  question: {
    id: number | string;
    title: string;
    titleAr?: string | null;
    level?: QuestionLevel | null;
    categoryName?: string;
    subCategoryName?: string;
  };
  number: number;
  /** Which topic names to show under the title. */
  show?: ("category" | "module")[];
}

/** One question in any public list. */
export function QuestionRow({ question: q, number, show = [] }: QuestionRowProps) {
  const title = questionTitle(q);
  return (
    <li>
      <Link href={`/question/${q.id}`} className="row">
        <span className="row__num" aria-hidden>{String(number).padStart(2, "0")}</span>
        <span className="row__main">
          <span className="row__title" dir={title.dir} lang={title.lang}>{title.text}</span>
          <span className="row__meta">
            <LevelBadge level={q.level} />
            {show.includes("category") && q.categoryName && <span>{bidi(q.categoryName)}</span>}
            {show.includes("module") && q.subCategoryName && <span>{bidi(q.subCategoryName)}</span>}
          </span>
        </span>
        <ArrowLeft size={20} className="row__go" aria-hidden />
      </Link>
    </li>
  );
}
