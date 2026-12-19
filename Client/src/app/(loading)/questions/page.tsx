"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { loadBank } from "@/lib/questionBank";
import { Category } from "@/types/category";
import { Question } from "@/types/question";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { QuestionRow } from "@/components/shared/QuestionRow";
import { Pagination } from "@/components/ui/Pagination";
import { getQuestionLevelLabel, getQuestionLevelRank } from "@/constants/questionLevels";
import { common, counts } from "@/i18n/ar/common";
import { bank as t } from "@/i18n/ar/public";
import { matchesSearch } from "@/lib/content";
import { bidi } from "@/lib/bidi";

const PAGE_SIZE = 20;

export default function QuestionsBankPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const levelParam = parseInt(searchParams.get("level") ?? "", 10);
  const level = Number.isNaN(levelParam) ? null : levelParam;
  const categoryId = searchParams.get("categoryId") ?? "";
  const pageParam = parseInt(searchParams.get("page") ?? "1", 10);

  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [term, setTerm] = useState(query);

  const load = useCallback(
    () =>
      loadBank()
        .then((data) => { setCategories(data.categories); setQuestions(data.questions); }, () => setFailed(true))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => { load(); }, [load]);

  const hrefFor = (next: { page?: number; level?: number | null; categoryId?: string; q?: string }) => {
    const value = { page: 1, level, categoryId, q: term, ...next };
    const params = new URLSearchParams();
    if (value.q.trim()) params.set("q", value.q.trim());
    if (value.categoryId) params.set("categoryId", value.categoryId);
    if (value.level !== null) params.set("level", String(value.level));
    if (value.page > 1) params.set("page", String(value.page));
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const found = useMemo(
    () =>
      questions.filter(
        (q) =>
          (level === null || getQuestionLevelRank(q.level) === level + 1) &&
          (!categoryId || String(q.categoryId) === categoryId) &&
          matchesSearch(term, [q.titleAr, q.title, q.answerAr, q.answer, q.categoryName, q.subCategoryName]),
      ),
    [questions, level, categoryId, term],
  );
  const totalPages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(Math.max(Number.isNaN(pageParam) ? 1 : pageParam, 1), totalPages);
  const shown = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="site-wrap site-wrap--narrow site-main">
        <header className="page-intro">
          <h1>{t.title}</h1>
          <p role="status">
            {loading ? t.fetching : `${counts.questions(found.length)}${level !== null ? ` · ${getQuestionLevelLabel(level)}` : ""}`}
          </p>
        </header>

        <form
          className="bank-tools"
          role="search"
          onSubmit={(e) => { e.preventDefault(); router.replace(hrefFor({ q: term }), { scroll: false }); }}
        >
          <div className="input-wrap">
            <Search size={20} aria-hidden />
            <input
              type="search"
              className="input"
              aria-label={t.searchAria}
              placeholder={t.searchPlaceholder}
              value={term}
              onChange={(e) => {
                setTerm(e.target.value);
                window.history.replaceState(null, "", hrefFor({ q: e.target.value }));
              }}
            />
          </div>
          <select
            className="select"
            aria-label={t.topicFilter}
            value={categoryId}
            onChange={(e) => router.replace(hrefFor({ categoryId: e.target.value }), { scroll: false })}
          >
            <option value="">{t.allTopics}</option>
            {categories.map((c) => <option key={c.id} value={String(c.id)}>{bidi(c.name)}</option>)}
          </select>
        </form>

        <nav className="segmented" aria-label={common.filterByLevel}>
          {[null, 0, 1, 2, 3].map((value) => (
            <Link key={String(value)} href={hrefFor({ level: value })} scroll={false} aria-current={level === value ? "page" : undefined}>
              {value === null ? common.allLevels : getQuestionLevelLabel(value)}
            </Link>
          ))}
        </nav>

        <div className="mt-5">
          {loading ? (
            <div className="skeleton-list" aria-busy="true" aria-label={t.loadingQuestions}>
              {[1, 2, 3, 4, 5].map((i) => <span key={i} className="skeleton h-20" />)}
            </div>
          ) : failed ? (
            <div className="alert" role="alert">
              <span>{t.loadFailed}</span>
              <button type="button" className="btn btn--sm" onClick={() => { setLoading(true); setFailed(false); load(); }}>{common.retry}</button>
            </div>
          ) : found.length === 0 ? (
            <div className="empty">
              <h2>{t.emptyTitle}</h2>
              <p>{t.emptyText}</p>
              <Link href={pathname} onClick={() => setTerm("")} className="btn btn--sm btn--primary">{t.showAll}</Link>
            </div>
          ) : (
            <ol className="rows">
              {shown.map((q, idx) => (
                <QuestionRow key={q.id} question={q} number={(page - 1) * PAGE_SIZE + idx + 1} show={["category", "module"]} />
              ))}
            </ol>
          )}
          {!loading && !failed && totalPages > 1 && (
            <Pagination page={page} totalPages={totalPages} totalCount={found.length} pageSize={PAGE_SIZE} hrefFor={(p) => hrefFor({ page: p })} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
