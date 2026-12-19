"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Shuffle } from "lucide-react";
import { CategoryIcon, categoryTone } from "@/components/shared/CategoryIcon";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { QUESTION_LEVELS, getQuestionLevelLabel, getQuestionLevelRank } from "@/constants/questionLevels";
import { common, counts } from "@/i18n/ar/common";
import { home as t } from "@/i18n/ar/public";
import { bidi } from "@/lib/bidi";
import { matchesSearch, questionTitle } from "@/lib/content";
import { loadQuestions } from "@/lib/questionBank";
import type { Category } from "@/types/category";
import type { Question } from "@/types/question";

const LevelBars = ({ rank }: { rank: number }) => (
  <span className="level__bars" aria-hidden>
    {[1, 2, 3, 4].map((i) => <i key={i} data-on={i <= rank ? "" : undefined} />)}
  </span>
);

const pickOther = (list: Question[], current?: Question["id"]) => {
  const pool = list.length > 1 ? list.filter((q) => q.id !== current) : list;
  return pool[Math.floor(Math.random() * pool.length)];
};

/**
 * The home curriculum: technologies as tabs, every published question as a tile inside its module,
 * and one card that asks the selected question the way an interviewer would.
 */
export function TopicMap({ categories, query }: { categories: Category[]; query: string }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [chosenId, setChosenId] = useState<string>("");
  const [askedId, setAskedId] = useState<Question["id"]>();
  const [level, setLevel] = useState(0);
  const card = useRef<HTMLElement>(null);

  const load = useCallback(
    () =>
      loadQuestions(categories).then(
        (list) => { setQuestions(list); setStatus("ready"); },
        () => setStatus("failed"),
      ),
    [categories],
  );
  useEffect(() => { load(); }, [load]);

  const matching = useMemo(() => {
    const term = query.trim();
    return new Set(
      questions
        .filter((q) => !term || matchesSearch(term, [q.categoryName, q.subCategoryName, q.titleAr, q.title]))
        .filter((q) => !level || getQuestionLevelRank(q.level) === level)
        .map((q) => q.id),
    );
  }, [questions, query, level]);

  const visible = categories.filter(
    (c) =>
      !query.trim() ||
      matchesSearch(query, [c.name, c.description, ...c.subCategories.map((s) => s.name)]) ||
      questions.some((q) => String(q.categoryId) === String(c.id) && matchesSearch(query, [q.titleAr, q.title])),
  );
  const selected = visible.find((c) => String(c.id) === chosenId) ?? visible[0];

  if (!selected) {
    return (
      <div className="empty">
        <h3>{t.noMatch(query.trim())}</h3>
        <p>{t.noMatchText}</p>
        <Link href={`/questions?q=${encodeURIComponent(query.trim())}`} className="btn btn--sm btn--primary">{t.searchInBank}</Link>
      </div>
    );
  }

  const inCategory = questions.filter((q) => String(q.categoryId) === String(selected.id));
  const askable = inCategory.filter((q) => matching.has(q.id));
  const asked = askable.find((q) => q.id === askedId) ?? askable[0];
  const title = asked && questionTitle(asked);

  const choose = (category: Category) => {
    setChosenId(String(category.id));
    setAskedId(pickOther(questions.filter((q) => String(q.categoryId) === String(category.id) && matching.has(q.id)))?.id);
  };

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowLeft" ? 1 : e.key === "ArrowUp" || e.key === "ArrowRight" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = visible[(index + step + visible.length) % visible.length];
    choose(next);
    document.getElementById(`tech-tab-${next.id}`)?.focus();
  };

  /** Without hover, a first tap shows the question on the card; the card opens it. */
  const onTile = (e: React.MouseEvent, id: Question["id"]) => {
    if (!window.matchMedia("(hover: none)").matches) return;
    e.preventDefault();
    setAskedId(id);
    card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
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
            <span className="skeleton h-40" />
            <span className="skeleton h-24" />
          </div>
        ) : status === "failed" ? (
          <div className="alert" role="alert">
            <span>{t.questionsFailed}</span>
            <button type="button" className="btn btn--sm" onClick={() => { setStatus("loading"); load(); }}>{common.retry}</button>
          </div>
        ) : asked && title ? (
          <article ref={card} className="ask" aria-label={t.askedCard}>
            <div className="ask__body" key={asked.id}>
              <p className="ask__meta">
                <LevelBadge level={asked.level} />
                <span>{bidi(asked.subCategoryName ?? "")}</span>
              </p>
              <h3 className="ask__title" dir={title.dir} lang={title.lang}>{title.text}</h3>
            </div>
            <div className="ask__actions">
              <Link href={`/question/${asked.id}`} className="btn btn--sm btn--primary">
                {t.checkAnswer} <ArrowLeft size={16} aria-hidden />
              </Link>
              {askable.length > 1 && (
                <button type="button" className="btn btn--sm" onClick={() => setAskedId(pickOther(askable, asked.id)?.id)}>
                  <Shuffle size={16} aria-hidden /> {t.another}
                </button>
              )}
            </div>
          </article>
        ) : (
          <p className="tmap__none">{t.noneAtLevel}</p>
        )}

        <div className="tmap__bar">
          <div className="tmap__levels" role="group" aria-label={common.filterByLevel}>
            {QUESTION_LEVELS.map(({ value, label }) => {
              const rank = getQuestionLevelRank(value);
              return (
                <button key={value} type="button" className="tmap__level" data-level={rank} aria-pressed={level === rank} onClick={() => setLevel(level === rank ? 0 : rank)}>
                  <LevelBars rank={rank} /> {label}
                </button>
              );
            })}
          </div>
          <Link href={`/category/${selected.id}`} className="link">{t.openTopic(bidi(selected.name))}</Link>
        </div>

        <p className="tmap__hint">{t.tilesHint}</p>

        {selected.subCategories.length === 0 ? (
          <p className="tmap__none">{t.modulesPending}</p>
        ) : (
          <ul className="tmap__modules">
            {selected.subCategories.map((sub) => {
              const own = inCategory.filter((q) => String(q.subCategoryId) === String(sub.id));
              return (
                <li key={sub.id}>
                  <Link href={`/subcategory/${sub.id}`} className="tmap__module">{bidi(sub.name)}</Link>
                  <ul className="tmap__tiles">
                    {own.map((q) => {
                      const item = questionTitle(q);
                      const rank = getQuestionLevelRank(q.level);
                      return (
                        <li key={q.id}>
                          <Link
                            href={`/question/${q.id}`}
                            className="tile"
                            data-level={rank}
                            data-dim={matching.has(q.id) ? undefined : ""}
                            data-asked={asked?.id === q.id ? "" : undefined}
                            aria-label={`${item.text}، ${getQuestionLevelLabel(q.level)}`}
                            title={item.text}
                            onMouseEnter={() => matching.has(q.id) && setAskedId(q.id)}
                            onFocus={() => matching.has(q.id) && setAskedId(q.id)}
                            onClick={(e) => onTile(e, q.id)}
                          >
                            <LevelBars rank={rank} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
