"use client";

import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { Eye, X } from "lucide-react";
import { AnswerContent } from "@/shared/components/AnswerContent";
import { LevelBadge } from "@/shared/components/LevelBadge";
import { common, counts } from "@/i18n/ar/common";
import { practice as t, ratingLabels } from "@/i18n/ar/study";
import { bidi } from "@/shared/utils/bidi";
import { questionTitle } from "@/shared/utils/content";
import { rateQuestion, rememberQuestion, type Rating } from "@/shared/utils/progress";
import type { Question } from "@/shared/types/question";
import { usePracticeSession } from "@/modules/practice/hooks/usePracticeSession";

const RATINGS: Rating[] = ["known", "unsure", "missed"];
const RATING_CLASS: Record<Rating, string> = { known: "btn--primary", unsure: "btn--sun", missed: "btn--coral" };

/** One run through a fixed list of questions: think, reveal, rate. */
function Run({ questions, onRepeat, onRestart }: { questions: Question[]; onRepeat: (list: Question[]) => void; onRestart: () => void }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<Record<string, Rating>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const question = questions[index];

  const next = () => {
    setRevealed(false);
    setIndex((i) => i + 1);
  };
  const rate = (rating: Rating) => {
    rateQuestion(question.id, rating);
    rememberQuestion(question.id);
    setResults((r) => ({ ...r, [String(question.id)]: rating }));
    next();
  };

  useEffect(() => { heading.current?.focus(); }, [index]);

  // Digits are read by key position, so they work with an Arabic keyboard layout too.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!question || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const onControl = e.target instanceof HTMLElement && e.target.closest("button, a, input, select, textarea");
    const digit = /^(?:Digit|Numpad)([123])$/.exec(e.code)?.[1];
    if (!revealed && e.key === " " && !onControl) {
      e.preventDefault();
      setRevealed(true);
    } else if (revealed && digit) {
      rate(RATINGS[Number(digit) - 1]);
    }
  });

  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  if (!question) {
    const weak = questions.filter((q) => results[String(q.id)] && results[String(q.id)] !== "known");
    const answered = Object.keys(results).length;
    return (
      <section className="session__card" aria-labelledby="done-title">
        <h1 id="done-title" ref={heading} tabIndex={-1}>{t.doneTitle}</h1>
        <p>{t.doneText(answered)}</p>
        <dl className="session__tally">
          {RATINGS.map((rating) => (
            <div key={rating} data-rating={rating}>
              <dt>{ratingLabels[rating]}</dt>
              <dd>{Object.values(results).filter((r) => r === rating).length}</dd>
            </div>
          ))}
          <div>
            <dt>{t.skipped}</dt>
            <dd>{questions.length - answered}</dd>
          </div>
        </dl>
        <div className="session__actions">
          {weak.length > 0 && (
            <button type="button" className="btn btn--primary" onClick={() => onRepeat(weak)}>
              {t.repeat(counts.questions(weak.length))}
            </button>
          )}
          <button type="button" className="btn" onClick={onRestart}>{t.restart}</button>
          <Link href="/review" className="btn">{t.toReview}</Link>
        </div>
      </section>
    );
  }

  const title = questionTitle(question);
  const answer = question.answerAr?.trim();

  return (
    <>
      <div className="session__progress">
        <span>{t.position(index + 1, questions.length)}</span>
        <progress max={questions.length} value={index} aria-label={t.position(index + 1, questions.length)} />
      </div>
      <section className="session__card" aria-labelledby="practice-question">
        <p className="session__meta">
          <LevelBadge level={question.level} />
          <span>{bidi(question.subCategoryName ?? "")}</span>
        </p>
        <h1 id="practice-question" ref={heading} tabIndex={-1} dir={title.dir} lang={title.lang}>{title.text}</h1>

        {revealed ? (
          <>
            <div className="session__answer">
              {answer ? <AnswerContent content={answer} lang={"ar"} /> : <p>{common.noAnswer}</p>}
            </div>
            <fieldset className="session__rate">
              <legend>{t.rate}</legend>
              {RATINGS.map((rating) => (
                <button key={rating} type="button" className={`btn ${RATING_CLASS[rating]}`} onClick={() => rate(rating)}>
                  {ratingLabels[rating]}
                </button>
              ))}
            </fieldset>
          </>
        ) : (
          <>
            <p className="session__hint">{t.think}</p>
            <div className="session__actions">
              <button type="button" className="btn btn--primary" onClick={() => setRevealed(true)}>
                <Eye size={18} aria-hidden /> {t.reveal}
              </button>
              <button type="button" className="btn btn--ghost" onClick={next}>{t.skip}</button>
            </div>
          </>
        )}
      </section>
      <p className="session__keys">{t.keys}</p>
      {revealed && <Link href={`/question/${question.id}`} className="link">{t.details}</Link>}
    </>
  );
}

export function PracticeView() {
  const { set, progress, session, loaded, again, list, startRound } = usePracticeSession();

  return (
    <div className="session">
      <header className="session__top">
        <span className="session__title">{t.title}</span>
        <Link href={set === "review" ? "/review" : "/"} className="btn btn--sm">
          <X size={16} aria-hidden /> {t.exit}
        </Link>
      </header>
      <main id="main" className="session__main">
        {session.error ? (
          <div className="alert" role="alert">
            <span>{session.error.message}</span>
            <button type="button" className="btn btn--sm" onClick={session.reload}>{common.retry}</button>
          </div>
        ) : !list || !loaded ? (
          <div className="skeleton-list" aria-busy="true" aria-label={t.loading}>
            <span className="skeleton h-8" />
            <span className="skeleton h-72" />
          </div>
        ) : list.length === 0 ? (
          <div className="empty">
            <h1>{t.emptyTitle}</h1>
            <p>{set === "review" && Object.keys(progress.ratings).length > 0 ? t.emptyReview : t.emptyText}</p>
            <Link href="/" className="btn btn--sm btn--primary">{t.pickTopic}</Link>
          </div>
        ) : (
          <Run key={`${set}-${again?.round ?? 0}`} questions={list} onRepeat={startRound} onRestart={() => startRound(loaded)} />
        )}
      </main>
    </div>
  );
}
