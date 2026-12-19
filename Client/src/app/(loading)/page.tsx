"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCategories } from "@/store/slices/categorySlice";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopicMap } from "@/features/home/TopicMap";
import { QUESTION_LEVELS, QUESTION_LEVEL_VALUES } from "@/constants/questionLevels";
import { common } from "@/i18n/ar/common";
import { home as t } from "@/i18n/ar/public";
import { normalizeSearch } from "@/lib/content";
import { bidi } from "@/lib/bidi";

const QUICK_FILTERS = ["C#", "ASP.NET", "SQL", "EF Core", "React"];

export default function Home() {
  const dispatch = useAppDispatch();
  const { items: categories, loading, error } = useAppSelector((state) => state.categories);
  const [search, setSearch] = useState("");

  const load = useCallback(() => { dispatch(fetchCategories({ activeOnly: true })); }, [dispatch]);
  useEffect(() => { load(); }, [load]);

  const matches = (term: string) => {
    const q = normalizeSearch(term);
    return categories.filter((cat) =>
      [cat.name, cat.description ?? "", ...(cat.subCategories ?? []).map((s) => s.name)]
        .some((text) => normalizeSearch(text).includes(q))
    );
  };
  const results = matches(search);
  const quickFilters = QUICK_FILTERS.filter((f) => matches(f).length > 0);
  const query = search.trim().toLowerCase();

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
                    <span>
                      <strong>{label}</strong>
                      <small>{t.levelHints[i]}</small>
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
          ) : error ? (
            <div className="alert" role="alert">
              <span>{t.loadFailed} {error}</span>
              <button type="button" className="btn btn--sm" onClick={load}>{common.retry}</button>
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
