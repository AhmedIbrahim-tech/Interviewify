"use client";

import React from "react";
import Link from "next/link";
import { Circle, CircleCheck, Search, X } from "lucide-react";
import type { Question } from "@/shared/types/question";
import { bidi } from "@/shared/utils/bidi";
import { questionTitle } from "@/shared/utils/content";
import { isStudied, type Progress } from "@/shared/utils/progress";
import { common } from "@/i18n/ar/common";
import { reader as t } from "@/i18n/ar/public";

interface QuestionSidebarProps {
  currentId: string;
  categoryId: number;
  categoryName: string;
  subCategoryId: number;
  subCategoryName: string;
  siblings: Question[];
  filteredSiblings: Question[];
  search: string;
  onSearchChange: (value: string) => void;
  progress: Progress;
  studiedCount: number;
  onNavigate?: () => void;
  /** The list is the whole category, in its own order, not one topic. */
  wholeCategory?: boolean;
}

export function QuestionSidebar({
  currentId,
  categoryId,
  categoryName,
  subCategoryId,
  subCategoryName,
  siblings,
  filteredSiblings,
  search,
  onSearchChange,
  progress,
  studiedCount,
  onNavigate,
  wholeCategory = false,
}: QuestionSidebarProps) {
  const total = siblings.length;
  const pct = total > 0 ? Math.round((studiedCount / total) * 100) : 0;

  return (
    <div className="doc-nav">
      <div className="doc-nav__head">
        <Link href={`/category/${categoryId}`} className="doc-nav__cat" onClick={onNavigate}>
          {bidi(categoryName)}
        </Link>
        {!wholeCategory && (
          <h2 className="doc-nav__module">
            <Link href={`/subcategory/${subCategoryId}`} onClick={onNavigate}>
              {bidi(subCategoryName)}
            </Link>
          </h2>
        )}
        {total > 0 && (
          <div className="doc-nav__progress">
            <div className="doc-nav__progress-row">
              <span>{t.studiedCount(studiedCount, total)}</span>
              <span className="tabular-nums">{pct}%</span>
            </div>
            <div className="doc-nav__bar" aria-hidden>
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="doc-nav__search input-wrap">
        <Search size={16} aria-hidden />
        <input
          type="search"
          className="input"
          aria-label={wholeCategory ? t.searchCategory : t.searchModule}
          placeholder={wholeCategory ? t.searchCategory : t.searchModule}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {search && (
          <button type="button" className="icon-btn" onClick={() => onSearchChange("")} aria-label={common.close}>
            <X size={14} />
          </button>
        )}
      </div>

      {filteredSiblings.length === 0 ? (
        <p className="doc-nav__empty">{wholeCategory ? t.noCategoryMatch : t.noModuleMatch}</p>
      ) : (
        <ol className="index-list">
          {filteredSiblings.map((s) => {
            const idx = siblings.findIndex((item) => String(item.id) === String(s.id));
            const item = questionTitle(s);
            const active = String(s.id) === currentId;
            const done = isStudied(progress, s.id);
            return (
              <li key={s.id}>
                <Link
                  href={`/question/${s.id}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  <span className="index-list__num" aria-hidden>{String(idx + 1).padStart(2, "0")}</span>
                  <span className="index-list__title" dir={item.dir} lang={item.lang}>{item.text}</span>
                  <span
                    className={`index-list__state ${done ? "index-list__state--done" : ""}`}
                    aria-label={done ? t.studiedLabel : t.unstudiedLabel}
                    title={done ? t.studiedLabel : t.unstudiedLabel}
                  >
                    {done ? <CircleCheck size={15} /> : <Circle size={14} />}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
