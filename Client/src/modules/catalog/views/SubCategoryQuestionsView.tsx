"use client";

import React, { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { questionService } from "@/shared/services/question.service";
import { subCategoryService } from "@/shared/services/subCategory.service";
import { unwrap } from "@/lib/api/errors";
import { useQuery } from "@/shared/hooks/useQuery";
import { SiteHeader } from "@/shared/layouts/SiteHeader";
import { SiteFooter } from "@/shared/layouts/SiteFooter";
import { AnswerContent } from "@/shared/components/AnswerContent";
import { LevelBadge } from "@/shared/components/LevelBadge";
import { ReviewToggle } from "@/shared/components/ReviewToggle";
import { QUESTION_LEVELS, QUESTION_LEVEL_VALUES, getQuestionLevelRank } from "@/shared/constants/questionLevels";
import { common } from "@/i18n/ar/common";
import { modulePage as t } from "@/i18n/ar/public";
import { study } from "@/i18n/ar/study";
import { bidi } from "@/shared/utils/bidi";
import { questionTitle } from "@/shared/utils/content";

/** A module read as a chapter: every question on one page, each answer opened when the reader is ready. */
const SubCategoryQuestionsView = () => {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const chapter = useQuery(String(id), async (signal) => {
    const [subCategory, questions] = await Promise.all([
      unwrap(subCategoryService.getById(Number(id), signal), t.loadFailed),
      unwrap(questionService.getBySubCategory(Number(id), signal), t.loadFailed),
    ]);
    return { subCategory, questions };
  }, t.loadFailed);
  const loaded = chapter.data && String(chapter.data.subCategory.id) === String(id) ? chapter.data : null;
  const subCategory = loaded?.subCategory ?? null;
  const all = loaded?.questions ?? [];
  const status = chapter.error ? "failed" : loaded ? "ready" : "loading";
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());

  const levelParam = parseInt(searchParams.get("level") ?? "", 10);
  const levelFilter = Number.isNaN(levelParam) ? null : levelParam;

  const questions = levelFilter === null ? all : all.filter((q) => getQuestionLevelRank(q.level) === levelFilter + 1);
  const allOpen = questions.length > 0 && questions.every((q) => open.has(String(q.id)));
  const categoryId = subCategory?.categoryId ?? all[0]?.categoryId;
  const categoryName = all[0]?.categoryName ?? common.topic;
  const moduleName = subCategory?.name ?? all[0]?.subCategoryName ?? common.module;
  const hrefFor = (level: number | null) => (level === null ? `/subcategory/${id}` : `/subcategory/${id}?level=${level}`);

  const setItem = (key: string, isOpen: boolean) =>
    setOpen((current) => {
      if (current.has(key) === isOpen) return current;
      const next = new Set(current);
      if (isOpen) next.add(key);
      else next.delete(key);
      return next;
    });

  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="site-wrap site-wrap--narrow site-main">
        <nav aria-label={common.breadcrumb} className="crumbs">
          <Link href="/">{common.allTopics}</Link>
          {categoryId && <Link href={`/category/${categoryId}`}>{bidi(categoryName)}</Link>}
          <span aria-current="page">{bidi(moduleName)}</span>
        </nav>

        <header className="page-intro">
          <h1>{bidi(moduleName)}</h1>
          <p>{t.intro}</p>
        </header>

        <nav className="segmented" aria-label={common.filterByLevel}>
          <Link href={hrefFor(null)} aria-current={levelFilter === null ? "page" : undefined}>{common.allLevels}</Link>
          {QUESTION_LEVELS.map(({ value, label }) => {
            const val = QUESTION_LEVEL_VALUES[value];
            return (
              <Link key={value} href={hrefFor(val)} aria-current={levelFilter === val ? "page" : undefined}>{label}</Link>
            );
          })}
        </nav>

        {status === "ready" && questions.length > 0 && (
          <div className="study__bar">
            <Link href={`/practice?set=module:${id}`} className="btn btn--primary">
              {study.practiseModule} <ArrowLeft size={18} aria-hidden />
            </Link>
            <button type="button" className="btn" onClick={() => setOpen(allOpen ? new Set() : new Set(questions.map((q) => String(q.id))))}>
              {allOpen ? study.closeAll : study.openAll}
            </button>
          </div>
        )}

        <div className="mt-5">
          {status === "loading" ? (
            <div className="skeleton-list" aria-busy="true" aria-label={common.loading}>
              {[1, 2, 3, 4].map((i) => <span key={i} className="skeleton h-20" />)}
            </div>
          ) : status === "failed" ? (
            <div className="alert" role="alert">
              <span>{chapter.error?.message}</span>
              <button type="button" className="btn btn--sm" onClick={chapter.reload}>{common.retry}</button>
            </div>
          ) : questions.length === 0 ? (
            <div className="empty">
              <h2>{levelFilter != null ? t.emptyAtLevel : t.empty}</h2>
              <p>{levelFilter != null ? t.tryAnotherLevel : t.pending}</p>
              <Link href={levelFilter != null ? hrefFor(null) : "/"} className="btn btn--sm btn--primary">
                {levelFilter != null ? t.showAllLevels : t.pickAnother}
              </Link>
            </div>
          ) : (
            <ol className="study">
              {questions.map((q) => {
                const key = String(q.id);
                const title = questionTitle(q);
                const answer = q.answerAr?.trim() || q.answer?.trim();
                return (
                  <li key={key}>
                    <details open={open.has(key)} onToggle={(e) => setItem(key, e.currentTarget.open)}>
                      <summary>
                        <span className="study__main">
                          <span className="row__title" dir={title.dir} lang={title.lang}>{title.text}</span>
                          <LevelBadge level={q.level} />
                        </span>
                        <ChevronDown size={20} aria-hidden />
                      </summary>
                      <div className="study__answer">
                        {answer ? <AnswerContent content={answer} lang={q.answerAr?.trim() ? "ar" : "en"} /> : <p>{common.noAnswer}</p>}
                        <div className="study__actions">
                          <ReviewToggle questionId={q.id} />
                          <Link href={`/question/${q.id}`} className="link">{study.openQuestion}</Link>
                        </div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};

export default SubCategoryQuestionsView;
