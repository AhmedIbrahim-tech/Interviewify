"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { QuestionRow } from "@/components/shared/QuestionRow";
import { Pagination } from "@/components/ui/Pagination";
import { getQuestionLevelLabel } from "@/constants/questionLevels";
import { common, counts } from "@/i18n/ar/common";
import { bank as t } from "@/i18n/ar/public";
import { unwrap } from "@/lib/apiError";
import { bidi } from "@/lib/bidi";
import { bankQuery, MAX_SEARCH_LENGTH, patchQuery, type QueryPatch } from "@/lib/listQuery";
import { useQuery } from "@/lib/useQuery";
import { usePageInRange, useSearchBox, useUrlQuery } from "@/lib/useUrlQuery";
import { categoryService } from "@/services/categoryService";
import { questionService } from "@/services/questionService";

export default function QuestionsBankPage() {
  const pathname = usePathname();
  const { params, setQuery } = useUrlQuery();
  const { draft, setDraft } = useSearchBox();
  const query = bankQuery(params);
  const level = query.level ?? null;

  const topics = useQuery("topics", (signal) => unwrap(categoryService.getAll(true, signal)));
  const result = useQuery(JSON.stringify(query), (signal) => unwrap(questionService.getPaged(query, signal), t.loadFailed));
  const data = result.data;
  usePageInRange(query.page, data?.totalPages, result.loading);

  const hrefFor = (patch: QueryPatch) => pathname + patchQuery(params.toString(), patch);
  const loading = result.loading && !data;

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
          <select
            className="select"
            aria-label={t.topicFilter}
            value={query.categoryId ?? ""}
            onChange={(e) => setQuery({ categoryId: e.target.value })}
          >
            <option value="">{t.allTopics}</option>
            {topics.data?.map((c) => <option key={c.id} value={String(c.id)}>{bidi(c.name)}</option>)}
          </select>
        </form>

        <nav className="segmented" aria-label={common.filterByLevel}>
          {[null, 0, 1, 2, 3].map((value) => (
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
