"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Circle, CircleCheck, Eye, EyeOff, List, PanelRightClose, PanelRightOpen } from "lucide-react";
import { AnswerContent } from "@/shared/components/AnswerContent";
import { LevelBadge } from "@/shared/components/LevelBadge";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { SiteHeader } from "@/shared/layouts/SiteHeader";
import { SiteFooter } from "@/shared/layouts/SiteFooter";
import { Dialog } from "@/shared/components/ui/Dialog";
import { common } from "@/i18n/ar/common";
import { reader as t } from "@/i18n/ar/public";
import { questionTitle } from "@/shared/utils/content";
import { bidi } from "@/shared/utils/bidi";
import { ReviewToggle } from "@/shared/components/ReviewToggle";
import { useQuestionReader } from "@/modules/questions/hooks/useQuestionReader";
import { QuestionSidebar } from "@/modules/questions/components/QuestionSidebar";
import { QuestionExamplesAccordion } from "@/shared/components/QuestionExamplesAccordion";
import { QuestionReferencesList } from "@/shared/components/QuestionReferencesList";
import { ErrorState } from "@/shared/components/states";

const QuestionDetailView = () => {
  const {
    id, page, question, siblings, filteredSiblings, loading,
    isSidebarOpen, setIsSidebarOpen,
    sidebarCollapsed, toggleSidebarCollapsed,
    answerVisible, toggleAnswerVisible,
    sidebarSearch, setSidebarSearch,
    progress, studied, studiedCount, studiedPct, handleToggleStudied,
    currentIndex, nextQuestion, prevQuestion,
  } = useQuestionReader();

  if (loading) {
    return (
      <div className="site">
        <SiteHeader />
        <main id="main" className="site-wrap site-main skeleton-list" aria-busy="true" aria-label={t.loading}>
          <span className="skeleton h-8 w-1/3" />
          <span className="skeleton h-24" />
          <span className="skeleton h-72" />
        </main>
        <SiteFooter />
      </div>
    );
  }
  if (page.error && page.error.status !== 404) {
    return (
      <div className="site">
        <SiteHeader />
        <main id="main" className="site-wrap site-wrap--narrow site-main">
          <ErrorState title={t.loadFailed} description={page.error.message} onRetry={page.reload} />
        </main>
        <SiteFooter />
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
        <SiteFooter />
      </div>
    );
  }

  const answerAr = question.answerAr?.trim();
  const answer = answerAr;
  const answerLang = "ar";
  const title = questionTitle(question);
  const wholeCategory = question.displayOrder != null;
  const listName = (wholeCategory ? question.categoryName : question.subCategoryName) ?? "";

  const sidebar = (
    <QuestionSidebar
      currentId={String(id)}
      categoryId={question.categoryId}
      categoryName={question.categoryName ?? ""}
      subCategoryId={question.subCategoryId}
      subCategoryName={question.subCategoryName ?? ""}
      siblings={siblings}
      filteredSiblings={filteredSiblings}
      search={sidebarSearch}
      onSearchChange={setSidebarSearch}
      progress={progress}
      studiedCount={studiedCount}
      onNavigate={() => setIsSidebarOpen(false)}
      wholeCategory={wholeCategory}
    />
  );

  return (
    <div className="site">
      <SiteHeader />
      <div className={`site-wrap doc-shell ${sidebarCollapsed ? "doc-shell--collapsed" : ""}`}>
        {!sidebarCollapsed && (
          <aside className="doc-sidebar" aria-label={t.questionsIn(listName)}>
            {siblings.length > 0 && (
              <div className="doc-sidebar__bar">
                <button
                  type="button"
                  className="btn btn--sm doc-collapse-btn"
                  onClick={toggleSidebarCollapsed}
                  aria-expanded
                  aria-label={t.collapseSidebar}
                  title={t.collapseSidebar}
                >
                  <PanelRightClose size={16} aria-hidden />
                  <span>{t.collapseSidebar}</span>
                </button>
              </div>
            )}
            {sidebar}
          </aside>
        )}

        <main id="main" className="doc-main">
          <div className="doc-topbar">
            <div className="doc-topbar__start">
              {siblings.length > 0 && sidebarCollapsed && (
                <button
                  type="button"
                  className="btn btn--sm doc-collapse-btn"
                  onClick={toggleSidebarCollapsed}
                  aria-expanded={false}
                  aria-label={t.expandSidebar}
                  title={t.expandSidebar}
                >
                  <PanelRightOpen size={16} aria-hidden />
                  <span>{t.expandSidebar}</span>
                </button>
              )}
              <nav aria-label={common.breadcrumb} className="crumbs">
                <Link href={`/category/${question.categoryId}`}>{bidi(question.categoryName ?? "")}</Link>
                <Link href={`/subcategory/${question.subCategoryId}`}>{bidi(question.subCategoryName ?? "")}</Link>
              </nav>
            </div>

            {siblings.length > 1 && (
              <div className="doc-topbar__controls">
                <button type="button" className="btn btn--sm reader__index-btn" onClick={() => setIsSidebarOpen(true)}>
                  <List size={16} aria-hidden /> {wholeCategory ? t.allInCategory : t.allInModule}
                </button>
              </div>
            )}
          </div>

          <header className="doc-header">
            <div className="reader__meta">
              {currentIndex !== -1 && <span className="chip chip--muted">{t.position(currentIndex + 1, siblings.length)}</span>}
              <LevelBadge level={question.level} size="md" />
              {!question.isActive && <StatusBadge label={common.draft} variant="warning" />}
              {siblings.length > 0 && (
                <span className="chip chip--muted">{t.studiedCount(studiedCount, siblings.length)}</span>
              )}
              <ReviewToggle questionId={question.id} />
            </div>
            {siblings.length > 0 && (
              <div className="doc-header__progress">
                <div className="doc-header__progress-row">
                  <span>{t.studiedCount(studiedCount, siblings.length)}</span>
                  <span className="tabular-nums">{studiedPct}%</span>
                </div>
                <div
                  className="doc-nav__bar"
                  role="progressbar"
                  aria-label={t.studiedCount(studiedCount, siblings.length)}
                  aria-valuenow={studiedPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${studiedPct}%` }} />
                </div>
              </div>
            )}
            <h1 className="reader__title" dir={title.dir} lang={title.lang}>{title.text}</h1>
          </header>

          <article className={`doc-article ${answerVisible ? "" : "doc-article--collapsed"}`} aria-labelledby="answer-title">
            <div className="doc-article__head">
              <h2 id="answer-title" className="doc-article__heading">{t.answer}</h2>
              <button
                type="button"
                className={`btn btn--sm doc-answer-toggle ${answerVisible ? "" : "btn--primary"}`}
                aria-expanded={answerVisible}
                aria-controls="answer-body"
                onClick={toggleAnswerVisible}
              >
                {answerVisible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
                <span>{answerVisible ? t.hideAnswer : t.showAnswer}</span>
              </button>
            </div>
            {answerVisible && (
              <div id="answer-body" className="doc-article__body" lang={answerLang} dir={answerLang === "ar" ? "rtl" : "ltr"}>
                {answer ? (
                  <>
                    <AnswerContent content={answer} lang={answerLang} />
                  </>
                ) : (
                  <p className="answer-content__placeholder">{common.noAnswer}</p>
                )}
              </div>
            )}
          </article>

          {answerVisible && question.examples && question.examples.length > 0 && (
            <QuestionExamplesAccordion key={question.id} examples={question.examples} />
          )}

          {answerVisible && question.references && question.references.length > 0 && (
            <QuestionReferencesList references={question.references} />
          )}

          <footer className="doc-footer">
            <div className="doc-footer__study">
              <button
                type="button"
                className={`btn ${studied ? "btn--primary" : ""}`}
                aria-pressed={studied}
                onClick={handleToggleStudied}
              >
                {studied ? <CircleCheck size={18} aria-hidden /> : <Circle size={18} aria-hidden />}
                {studied ? t.markedStudied : t.markStudied}
              </button>
            </div>

            {siblings.length > 0 && (
              <nav className="pager" aria-label={t.navigation}>
                {([[t.previous, prevQuestion], [t.next, nextQuestion]] as const).map(([label, q], i) =>
                  q ? (
                    <Link key={label} href={`/question/${q.id}`} className={`pager__link ${i ? "pager__link--next" : ""}`}>
                      <span>{i === 0 && <ArrowRight size={16} aria-hidden />}{label}{i === 1 && <ArrowLeft size={16} aria-hidden />}</span>
                      <strong dir={questionTitle(q).dir} lang={questionTitle(q).lang}>{questionTitle(q).text}</strong>
                    </Link>
                  ) : (
                    <span key={label} className="pager__end">{i ? (wholeCategory ? t.lastInCategory : t.last) : (wholeCategory ? t.firstInCategory : t.first)}</span>
                  )
                )}
              </nav>
            )}
          </footer>
        </main>
      </div>

      <Dialog open={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} title={listName} variant="drawer">
        <div className="dialog__body">{sidebar}</div>
      </Dialog>

      <SiteFooter />
    </div>
  );
};

export default QuestionDetailView;
