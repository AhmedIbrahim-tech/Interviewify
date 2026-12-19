"use client";

import React from "react";
import { useHomeTopics } from "@/modules/home/hooks/useHomeTopics";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { SiteHeader } from "@/shared/layouts/SiteHeader";
import { SiteFooter } from "@/shared/layouts/SiteFooter";
import { TopicMap } from "@/modules/home/components/TopicMap";
import { QUESTION_LEVELS, QUESTION_LEVEL_VALUES } from "@/shared/constants/questionLevels";
import { LevelIcon } from "@/shared/components/LevelIcon";
import { common } from "@/i18n/ar/common";
import { home as t } from "@/i18n/ar/public";
import { bidi } from "@/shared/utils/bidi";
import { study } from "@/i18n/ar/study";
import { useProgress } from "@/shared/utils/progress";

export default function HomeView() {
  const { topics, categories, loading, search, setSearch, results, quickFilters, query } = useHomeTopics();
  const { lastQuestionId } = useProgress();

  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="site-wrap site-main">
        <section className="hero">
          <div className="min-w-0">
            <h1 className="hero__title">
              {t.titleBefore} <span className="mark" dir="ltr">{t.titleMark}</span> {t.titleAfter}
            </h1>
            <p className="hero__lead">
              {t.lead}
            </p>
            {lastQuestionId && (
              <Link href={`/question/${lastQuestionId}`} className="btn btn--sm btn--sun mt-4">
                {study.resume}
              </Link>
            )}
            <div className="hero__search input-wrap">
              <Search size={20} aria-hidden />
              <input
                type="search"
                className="input"
                aria-label={t.searchAria}
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {quickFilters.length > 0 && (
              <div className="hero__filters" role="group" aria-label={t.quickFilters}>
                {["", ...quickFilters].map((value) => {
                  const tag = value || t.all;
                  return (
                    <button key={tag} type="button" className="filter-key" aria-pressed={query === value.toLowerCase()} onClick={() => setSearch(value)}>
                      {bidi(tag)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <nav className="ladder" aria-labelledby="ladder-title">
            <h2 id="ladder-title" className="ladder__title">{t.ladderTitle}</h2>
            <ol>
              {QUESTION_LEVELS.map(({ value, label }, i) => (
                <li key={value}>
                  <Link href={`/questions?level=${QUESTION_LEVEL_VALUES[value]}`} className={`ladder__rung ladder__rung--${i + 1}`}>
                    <span className="ladder__rung-main">
                      <LevelIcon level={value} size={22} />
                      <span>
                        <strong>{label}</strong>
                        <small>{t.levelHints[i]}</small>
                      </span>
                    </span>
                    <ArrowLeft size={20} aria-hidden />
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </section>

        <section aria-labelledby="topics-title">
          <div className="section-head">
            <h2 id="topics-title">{t.asked}</h2>
            <Link href="/questions" className="link">{t.browseAll}</Link>
          </div>
          <p className="sr-only" role="status">{query && !loading ? t.matching(results.length) : ""}</p>

          {loading ? (
            <div className="skeleton-list" aria-busy="true" aria-label={t.loadingTopics}>
              {[1, 2].map((i) => <span key={i} className="skeleton h-32" />)}
            </div>
          ) : topics.error ? (
            <div className="alert" role="alert">
              <span>{t.loadFailed} {topics.error.message}</span>
              <button type="button" className="btn btn--sm" onClick={topics.reload}>{common.retry}</button>
            </div>
          ) : categories.length === 0 ? (
            <div className="empty">
              <h3>{t.emptyTitle}</h3>
              <p>{t.emptyText}</p>
            </div>
          ) : (
            <TopicMap categories={categories} query={search} />
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
