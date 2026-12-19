"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { questionService } from "@/services/questionService";
import { subCategoryService } from "@/services/subCategoryService";
import { Question } from "@/types/question";
import { SubCategory } from "@/types/category";
import { notify } from "@/lib/notify";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { QuestionRow } from "@/components/shared/QuestionRow";
import { Pagination } from "@/components/ui/Pagination";
import { QUESTION_LEVELS, QUESTION_LEVEL_VALUES, getQuestionLevelRank } from "@/constants/questionLevels";
import { common } from "@/i18n/ar/common";
import { modulePage as t } from "@/i18n/ar/public";
import { bidi } from "@/lib/bidi";

const PAGE_SIZE = 15;

const SubCategoryQuestionsPage = () => {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const [subCategory, setSubCategory] = useState<SubCategory | null>(null);
  const [all, setAll] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const levelParam = parseInt(searchParams.get("level") ?? "", 10);
  const levelFilter = Number.isNaN(levelParam) ? null : levelParam;
  const pageParam = parseInt(searchParams.get("page") ?? "1", 10);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [subRes, res] = await Promise.all([
        subCategoryService.getSubCategoryById(Number(id)),
        questionService.getQuestionsBySubCategory(Number(id)),
      ]);
      if (subRes.isSuccess) setSubCategory(subRes.data);
      else notify.error(subRes.message || t.loadFailed);
      if (res.isSuccess) setAll(res.data);
    } catch {
      notify.error(t.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = levelFilter === null ? all : all.filter((q) => getQuestionLevelRank(q.level) === levelFilter + 1);
  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const page = Math.min(Math.max(Number.isNaN(pageParam) ? 1 : pageParam, 1), totalPages);
  const questions = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const categoryId = subCategory?.categoryId ?? all[0]?.categoryId;
  const categoryName = all[0]?.categoryName ?? common.topic;
  const moduleName = subCategory?.name ?? all[0]?.subCategoryName ?? common.module;

  const hrefFor = (nextPage: number, level: number | null = levelFilter) => {
    const params = new URLSearchParams();
    if (level !== null) params.set("level", String(level));
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/subcategory/${id}?${qs}` : `/subcategory/${id}`;
  };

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
          <Link href={hrefFor(1, null)} aria-current={levelFilter === null ? "page" : undefined}>{common.allLevels}</Link>
          {QUESTION_LEVELS.map(({ value, label }) => {
            const val = QUESTION_LEVEL_VALUES[value];
            return (
              <Link key={value} href={hrefFor(1, val)} aria-current={levelFilter === val ? "page" : undefined}>{label}</Link>
            );
          })}
        </nav>

        <div className="mt-5">
          {loading ? (
            <div className="skeleton-list" aria-busy="true" aria-label={common.loading}>
              {[1, 2, 3, 4].map((i) => <span key={i} className="skeleton h-20" />)}
            </div>
          ) : questions.length === 0 ? (
            <div className="empty">
              <h2>{levelFilter != null ? t.emptyAtLevel : t.empty}</h2>
              <p>{levelFilter != null ? t.tryAnotherLevel : t.pending}</p>
              <Link href={levelFilter != null ? hrefFor(1, null) : "/"} className="btn btn--sm btn--primary">
                {levelFilter != null ? t.showAllLevels : t.pickAnother}
              </Link>
            </div>
          ) : (
            <ol className="rows">
              {questions.map((q, idx) => <QuestionRow key={q.id} question={q} number={(page - 1) * PAGE_SIZE + idx + 1} />)}
            </ol>
          )}
          {!loading && totalCount > PAGE_SIZE && (
            <Pagination page={page} totalPages={totalPages} totalCount={totalCount} pageSize={PAGE_SIZE} hrefFor={(p) => hrefFor(p)} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};

export default SubCategoryQuestionsPage;
