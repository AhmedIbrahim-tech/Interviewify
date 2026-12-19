"use client";

import React from "react";
import { CustomSelect } from "@/shared/components/CustomSelect";
import Link from "next/link";
import { Search } from "lucide-react";
import { SiteHeader } from "@/shared/layouts/SiteHeader";
import { SiteFooter } from "@/shared/layouts/SiteFooter";
import { QuestionRow } from "@/shared/components/QuestionRow";
import { Pagination } from "@/shared/components/ui/Pagination";
import { QUESTION_LEVELS, QUESTION_LEVEL_VALUES, getQuestionLevelLabel } from "@/shared/constants/questionLevels";
import { common, counts } from "@/i18n/ar/common";
import { bank as t } from "@/i18n/ar/public";
import { bidi } from "@/shared/utils/bidi";
import { MAX_SEARCH_LENGTH } from "@/shared/utils/listQuery";
import { useQuestionBank } from "@/modules/questions/hooks/useQuestionBank";

export default function QuestionsBankView() {
  const { pathname, setQuery, draft, setDraft, query, level, topics, result, data, hrefFor, loading } = useQuestionBank();

  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="site-wrap site-wrap--narrow site-main">
        <header className="page-intro">
          <h1>{t.title}</h1>
          <p role="status">
            {loading ? t.fetching : data && !result.error ? `${counts.questions(data.totalCount)}${level !== null ? ` · ${getQuestionLevelLabel(level)}` : ""}` : ""}
          </p>
        </header>

        <form
          className="bank-tools"
          role="search"
          onSubmit={(e) => { e.preventDefault(); setQuery({ q: draft }, "replace"); }}
        >
          <div className="input-wrap">
            <Search size={20} aria-hidden />
            <input
              type="search"
              className="input"
              maxLength={MAX_SEARCH_LENGTH}
              aria-label={t.searchAria}
              placeholder={t.searchPlaceholder}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </div>
          <CustomSelect placeholder={t.topicFilter} value={query.categoryId ?? ""}
            options={[{ value: "", label: t.allTopics }, ...(topics.data ?? []).map(c => ({ value: String(c.id), label: bidi(c.name) }))]}
            onChange={value => setQuery({ categoryId: String(value) })} />
        </form>

        <nav className="segmented" aria-label={common.filterByLevel}>
          {[null, ...QUESTION_LEVELS.map((l) => QUESTION_LEVEL_VALUES[l.value])].map((value) => (
            <Link key={String(value)} href={hrefFor({ level: value })} scroll={false} aria-current={level === value ? "page" : undefined}>
              {value === null ? common.allLevels : getQuestionLevelLabel(value)}
            </Link>
          ))}
        </nav>

        <div className="mt-5" aria-busy={result.loading}>
          {loading ? (
            <div className="skeleton-list" aria-label={t.loadingQuestions}>
              {[1, 2, 3, 4, 5].map((i) => <span key={i} className="skeleton h-20" />)}
            </div>
          ) : result.error ? (
            <div className="alert" role="alert">
              <span>{result.error.message}</span>
              <button type="button" className="btn btn--sm" onClick={result.reload}>{common.retry}</button>
            </div>
          ) : !data || data.totalCount === 0 ? (
            <div className="empty">
              <h2>{t.emptyTitle}</h2>
              <p>{t.emptyText}</p>
              <Link href={pathname} className="btn btn--sm btn--primary">{t.showAll}</Link>
            </div>
          ) : (
            <ol className="rows">
              {data.items.map((q, i) => (
                <QuestionRow key={q.id} question={q} number={(data.pageIndex - 1) * data.pageSize + i + 1} show={["category", "module"]} />
              ))}
            </ol>
          )}
          {data && !result.error && data.totalPages > 1 && data.pageIndex <= data.totalPages && (
            <Pagination page={data.pageIndex} totalPages={data.totalPages} totalCount={data.totalCount} pageSize={data.pageSize} hrefFor={(p) => hrefFor({ page: p })} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
