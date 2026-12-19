"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { questionService } from "@/shared/services/question.service";
import { unwrap } from "@/lib/api/errors";
import { useQuery } from "@/shared/hooks/useQuery";
import { AnswerContent } from "@/shared/components/AnswerContent";
import { ArrowLeft, ArrowRight, List } from "lucide-react";
import { LevelBadge } from "@/shared/components/LevelBadge";
import { SiteHeader } from "@/shared/layouts/SiteHeader";
import { Dialog } from "@/shared/components/ui/Dialog";
import { common } from "@/i18n/ar/common";
import { reader as t } from "@/i18n/ar/public";
import { questionTitle } from "@/shared/utils/content";
import { bidi } from "@/shared/utils/bidi";
import { ReviewToggle } from "@/shared/components/ReviewToggle";
import { rememberQuestion } from "@/shared/utils/progress";

const QuestionDetailView = () => {
  const { id } = useParams();
  const page = useQuery(String(id), async (signal) => {
    const question = await unwrap(questionService.getById(Number(id), signal), t.loadFailed);
    // The module list is a convenience: the question is still readable without it.
    const siblings = await unwrap(questionService.getBySubCategory(question.subCategoryId, signal)).catch(() => []);
    return { question, siblings };
  }, t.loadFailed);
  const loaded = page.data && String(page.data.question.id) === String(id) ? page.data : null;
  const question = loaded?.question ?? null;
  const siblings = loaded?.siblings ?? [];
  const loading = page.loading;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const readId = question?.id;
  useEffect(() => {
    if (readId !== undefined) rememberQuestion(readId);
  }, [readId]);

  const currentIndex = siblings.findIndex((s) => String(s.id) === String(id));
  const nextQuestion = currentIndex !== -1 && currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;
  const prevQuestion = currentIndex !== -1 && currentIndex > 0 ? siblings[currentIndex - 1] : null;

  if (loading) {
    return (
      <div className="site">
        <SiteHeader />
        <main id="main" className="site-wrap site-wrap--narrow site-main skeleton-list" aria-busy="true" aria-label={t.loading}>
          <span className="skeleton h-8 w-1/3" />
          <span className="skeleton h-24" />
          <span className="skeleton h-72" />
        </main>
      </div>
    );
  }
  if (page.error && page.error.status !== 404) {
    return (
      <div className="site">
        <SiteHeader />
        <main id="main" className="site-wrap site-wrap--narrow site-main">
          <div className="alert" role="alert">
            <span>{page.error.message}</span>
            <button type="button" className="btn btn--sm" onClick={page.reload}>{common.retry}</button>
          </div>
        </main>
      </div>
    );
  }
  if (!question) {
    return (
      <div className="site">
        <SiteHeader />
        <main id="main" className="site-wrap site-wrap--narrow site-main">
          <div className="empty">
            <h1>{t.unavailable}</h1>
            <p>{t.unavailableText}</p>
            <Link href="/questions" className="btn btn--sm btn--primary">{t.openBank}</Link>
          </div>
        </main>
      </div>
    );
  }

  const answerAr = question.answerAr?.trim();
  const answer = answerAr || question.answer?.trim();
  const answerLang = answerAr || !answer ? "ar" : "en";
  const title = questionTitle(question);

  const moduleIndex = (
    <ol className="index-list">
      {siblings.map((s, idx) => {
        const item = questionTitle(s);
        return (
          <li key={s.id}>
            <Link
              href={`/question/${s.id}`}
              aria-current={String(s.id) === String(id) ? "page" : undefined}
              onClick={() => setIsSidebarOpen(false)}
            >
              <span aria-hidden>{String(idx + 1).padStart(2, "0")}</span>
              <span dir={item.dir} lang={item.lang}>{item.text}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div className="site">
      <SiteHeader />
      <div className="site-wrap reader">
        <aside className="reader__index" aria-label={t.questionsIn(question.subCategoryName ?? "")}>
          <h2><Link href={`/subcategory/${question.subCategoryId}`}>{question.subCategoryName}</Link></h2>
          {moduleIndex}
        </aside>

        <main id="main" className="reader__main">
          <nav aria-label={common.breadcrumb} className="crumbs">
            <Link href={`/category/${question.categoryId}`}>{bidi(question.categoryName ?? "")}</Link>
            <Link href={`/subcategory/${question.subCategoryId}`}>{question.subCategoryName}</Link>
          </nav>

          <div className="reader__meta">
            {currentIndex !== -1 && <span className="chip chip--muted">{t.position(currentIndex + 1, siblings.length)}</span>}
            <LevelBadge level={question.level} />
            <ReviewToggle questionId={question.id} />
            {siblings.length > 1 && (
              <button type="button" className="btn btn--sm reader__index-btn" onClick={() => setIsSidebarOpen(true)}>
                <List size={16} aria-hidden /> {t.allInModule}
              </button>
            )}
          </div>

          <h1 className="reader__title" dir={title.dir} lang={title.lang}>{title.text}</h1>

          <section className="answer-sheet" aria-labelledby="answer-title">
            <div className="answer-sheet__head">
              <h2 id="answer-title">{t.answer}</h2>
            </div>
            <div className="answer-sheet__body" lang={answerLang} dir={answerLang === "ar" ? "rtl" : "ltr"}>
              {answer ? (
                <>
                  {answerLang === "en" && <p className="hint" lang="ar" dir="rtl">{t.notTranslated}</p>}
                  <AnswerContent content={answer} lang={answerLang} />
                </>
              ) : (
                <p className="answer-content__placeholder">{common.noAnswer}</p>
              )}
            </div>
          </section>

          {siblings.length > 0 && (
            <nav className="pager" aria-label={t.navigation}>
              {([[t.previous, prevQuestion], [t.next, nextQuestion]] as const).map(([label, q], i) =>
                q ? (
                  <Link key={label} href={`/question/${q.id}`} className={`pager__link ${i ? "pager__link--next" : ""}`}>
                    <span>{i === 0 && <ArrowRight size={16} aria-hidden />}{label}{i === 1 && <ArrowLeft size={16} aria-hidden />}</span>
                    <strong dir={questionTitle(q).dir} lang={questionTitle(q).lang}>{questionTitle(q).text}</strong>
                  </Link>
                ) : (
                  <span key={label} className="pager__end">{i ? t.last : t.first}</span>
                )
              )}
            </nav>
          )}
        </main>
      </div>

      <Dialog open={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} title={question.subCategoryName} variant="drawer">
        <div className="dialog__body">{moduleIndex}</div>
      </Dialog>
    </div>
  );
};

export default QuestionDetailView;
