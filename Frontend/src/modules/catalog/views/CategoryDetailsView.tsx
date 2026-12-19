"use client";

import React from "react";
import Link from "next/link";
import { SubCategory } from "@/shared/types/category";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/shared/layouts/SiteHeader";
import { SiteFooter } from "@/shared/layouts/SiteFooter";
import { QuestionRow } from "@/shared/components/QuestionRow";
import { CategoryIcon, categoryTone } from "@/shared/components/CategoryIcon";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { common, counts } from "@/i18n/ar/common";
import { topicPage as t } from "@/i18n/ar/public";
import { bidi } from "@/shared/utils/bidi";
import { study } from "@/i18n/ar/study";
import { useCategoryDetails } from "@/modules/catalog/hooks/useCategoryDetails";

const CategoryDetailsView = () => {
  const { category, questions, loading, modules, handleStartJourney } = useCategoryDetails();

  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="site-wrap site-main">
        {loading ? (
          <div className="flex justify-center py-24"><LoadingSpinner /></div>
        ) : category && (
          <>
            <nav aria-label={common.breadcrumb} className="crumbs">
              <Link href="/">{common.allTopics}</Link>
              <span aria-current="page">{bidi(category.name)}</span>
            </nav>

            <header className={`title-block ${categoryTone(category.id)}`}>
              <CategoryIcon name={category.name} size={44} />
              <div>
                <h1>{bidi(category.name)}</h1>
                <p>{category.description || t.fallbackDescription}</p>
              </div>
              {questions.length > 0 && (
                <Link href={`/practice?set=category:${category.id}`} className="btn">{study.practiseTopic}</Link>
              )}
              <button type="button" onClick={handleStartJourney} className="btn">
                {t.startFirst} <ArrowLeft size={18} aria-hidden />
              </button>
            </header>

            <div className="split">
              <section aria-labelledby="modules-title" className="split__side">
                <h2 id="modules-title" className="section-title">{t.modules}</h2>
                {modules.length === 0 ? (
                  <div className="empty"><p>{t.noModules}</p></div>
                ) : (
                  <ul className="rows">
                    {modules.map((sub: SubCategory) => (
                      <li key={sub.id}>
                        <Link href={`/subcategory/${sub.id}`} className="row">
                          <span className="row__main row__title">{bidi(sub.name)}</span>
                          <ArrowLeft size={18} className="row__go" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section aria-labelledby="questions-title" className="min-w-0">
                <h2 id="questions-title" className="section-title">{counts.questions(questions.length)}</h2>
                {questions.length === 0 ? (
                  <div className="empty">
                    <p>{t.pending}</p>
                    <Link href="/questions" className="btn btn--sm btn--primary">{t.openBank}</Link>
                  </div>
                ) : (
                  <ol className="rows">
                    {questions.map((q, idx) => <QuestionRow key={q.id} question={q} number={idx + 1} show={["module"]} />)}
                  </ol>
                )}
              </section>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
};

export default CategoryDetailsView;
