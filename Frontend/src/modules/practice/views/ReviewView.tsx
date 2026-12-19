"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { SiteFooter } from "@/shared/layouts/SiteFooter";
import { SiteHeader } from "@/shared/layouts/SiteHeader";
import { LevelBadge } from "@/shared/components/LevelBadge";
import { common, counts } from "@/i18n/ar/common";
import { ratingLabels, review as t } from "@/i18n/ar/study";
import { bidi } from "@/shared/utils/bidi";
import { questionTitle } from "@/shared/utils/content";
import { useReviewList } from "@/modules/practice/hooks/useReviewList";

export function ReviewView() {
  const { progress, ids, result, due, markKnown } = useReviewList();

  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="site-wrap site-wrap--narrow site-main">
        <header className="page-intro">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </header>

        {result.loading && due.length === 0 && ids.length > 0 ? (
          <div className="skeleton-list" aria-busy="true" aria-label={common.loading}>
            {[1, 2, 3].map((i) => <span key={i} className="skeleton h-20" />)}
          </div>
        ) : result.error ? (
          <div className="alert" role="alert">
            <span>{result.error.message}</span>
            <button type="button" className="btn btn--sm" onClick={result.reload}>{common.retry}</button>
          </div>
        ) : due.length === 0 ? (
          <div className="empty">
            <h2>{t.emptyTitle}</h2>
            <p>{t.emptyText}</p>
            <Link href="/practice?set=all" className="btn btn--sm btn--primary">{t.practiseAll}</Link>
          </div>
        ) : (
          <>
            <Link href="/practice?set=review" className="btn btn--primary">
              {t.practise(counts.questions(due.length))} <ArrowLeft size={18} aria-hidden />
            </Link>
            <ul className="rows mt-5">
              {due.map((q) => {
                const title = questionTitle(q);
                return (
                  <li key={q.id} className="review-row">
                    <Link href={`/question/${q.id}`} className="row">
                      <span className="row__main">
                        <span className="row__title" dir={title.dir} lang={title.lang}>{title.text}</span>
                        <span className="row__meta">
                          <span className="chip">{ratingLabels[progress.ratings[String(q.id)]]}</span>
                          <LevelBadge level={q.level} />
                          <span>{bidi(q.subCategoryName ?? "")}</span>
                        </span>
                      </span>
                    </Link>
                    <button type="button" className="btn btn--sm" onClick={() => markKnown(q.id)}>
                      <Check size={16} aria-hidden /> {t.remove}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
