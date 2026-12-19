"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CategoryIcon, categoryTone } from "@/shared/components/CategoryIcon";
import { QuestionRow } from "@/shared/components/QuestionRow";
import { common, counts } from "@/i18n/ar/common";
import { home as t } from "@/i18n/ar/public";
import { bidi } from "@/shared/utils/bidi";
import { matchesSearch } from "@/shared/utils/content";
import { loadQuestions } from "@/shared/utils/questionBank";
import { useQuery } from "@/shared/hooks/useQuery";
import type { Category } from "@/shared/types/category";

const PREVIEW = 5;

/**
 * The home curriculum: pick a technology, optionally a module, and read the actual questions.
 * One button turns the current selection into a practice session.
 */
export function TopicMap({ categories, query }: { categories: Category[]; query: string }) {
  const bank = useQuery(categories.map((c) => c.id).join(","), (signal) => loadQuestions(categories, signal));
  const questions = bank.data ?? [];
  const status = bank.error ? "failed" : bank.data ? "ready" : "loading";
  const [chosenId, setChosenId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [expanded, setExpanded] = useState(false);

  const term = query.trim();
  const found = term
    ? questions.filter((q) => matchesSearch(term, [q.categoryName, q.subCategoryName, q.titleAr, q.title]))
    : questions;
  const visible = categories.filter(
    (c) =>
      !term ||
      matchesSearch(term, [c.name, c.description, ...c.subCategories.map((s) => s.name)]) ||
      found.some((q) => String(q.categoryId) === String(c.id)),
  );
  const selected = visible.find((c) => String(c.id) === chosenId) ?? visible[0];

  if (!selected) {
    return (
      <div className="empty">
        <h3>{t.noMatch(term)}</h3>
        <p>{t.noMatchText}</p>
        <Link href={`/questions?q=${encodeURIComponent(term)}`} className="btn btn--sm btn--primary">{t.searchInBank}</Link>
      </div>
    );
  }

  const inCategory = found.filter((q) => String(q.categoryId) === String(selected.id));
  const activeModule = selected.subCategories.find((s) => String(s.id) === moduleId);
  const inView = activeModule ? inCategory.filter((q) => String(q.subCategoryId) === String(activeModule.id)) : inCategory;
  const shown = expanded ? inView : inView.slice(0, PREVIEW);
  const practiceSet = activeModule ? `module:${activeModule.id}` : `category:${selected.id}`;

  const choose = (category: Category) => {
    setChosenId(String(category.id));
    setModuleId("");
    setExpanded(false);
  };
  const chooseModule = (id: string) => {
    setModuleId(id);
    setExpanded(false);
  };

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowLeft" ? 1 : e.key === "ArrowUp" || e.key === "ArrowRight" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = visible[(index + step + visible.length) % visible.length];
    choose(next);
    document.getElementById(`tech-tab-${next.id}`)?.focus();
  };

  return (
    <div className={`tmap ${categoryTone(selected.id)}`}>
      <div className="tmap__rail" role="tablist" aria-label={t.technologies} aria-orientation="vertical">
        {visible.map((c, i) => {
          const total = questions.filter((q) => String(q.categoryId) === String(c.id)).length;
          const active = c.id === selected.id;
          return (
            <button
              key={c.id}
              id={`tech-tab-${c.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="tech-panel"
              tabIndex={active ? 0 : -1}
              className={`tmap__tab ${categoryTone(c.id)}`}
              onClick={() => choose(c)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <CategoryIcon name={c.name} size={22} />
              <span className="tmap__name">{bidi(c.name)}</span>
              <span className="tmap__total">{status === "ready" ? counts.questions(total) : " "}</span>
            </button>
          );
        })}
      </div>

      <div id="tech-panel" role="tabpanel" aria-labelledby={`tech-tab-${selected.id}`} className="tmap__panel">
        {status === "loading" ? (
          <div className="skeleton-list" aria-busy="true" aria-label={t.loadingTopics}>
            <span className="skeleton h-16" />
            <span className="skeleton h-72" />
          </div>
        ) : status === "failed" ? (
          <div className="alert" role="alert">
            <span>{t.questionsFailed}</span>
            <button type="button" className="btn btn--sm" onClick={bank.reload}>{common.retry}</button>
          </div>
        ) : (
          <>
            <div className="tmap__head">
              <h3>{bidi(activeModule?.name ?? selected.name)}</h3>
              {inView.length > 0 && (
                <Link href={`/practice?set=${practiceSet}`} className="btn btn--primary">
                  {t.practise(counts.questions(questions.filter((q) => (activeModule ? String(q.subCategoryId) === String(activeModule.id) : String(q.categoryId) === String(selected.id))).length))}
                  <ArrowLeft size={18} aria-hidden />
                </Link>
              )}
            </div>

            {selected.subCategories.length > 1 && (
              <div className="tmap__modules" role="group" aria-label={t.pickModule}>
                {[{ id: "", name: t.allModules }, ...selected.subCategories].map((s) => (
                  <button key={s.id} type="button" className="filter-key" aria-pressed={String(s.id) === String(activeModule?.id ?? "")} onClick={() => chooseModule(String(s.id))}>
                    {bidi(s.name)}
                  </button>
                ))}
              </div>
            )}

            {inView.length === 0 ? (
              <p className="tmap__none">{t.noneHere}</p>
            ) : (
              <ol className="rows tmap__rows">
                {shown.map((q, i) => (
                  <QuestionRow key={q.id} question={q} number={i + 1} show={activeModule ? [] : ["module"]} />
                ))}
              </ol>
            )}

            <div className="tmap__foot">
              {inView.length > PREVIEW && (
                <button type="button" className="btn btn--sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                  {expanded ? t.showLess : t.showAll(counts.questions(inView.length))}
                </button>
              )}
              <Link href={activeModule ? `/subcategory/${activeModule.id}` : `/category/${selected.id}`} className="link">
                {activeModule ? t.studyModule : t.openTopic(bidi(selected.name))}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
