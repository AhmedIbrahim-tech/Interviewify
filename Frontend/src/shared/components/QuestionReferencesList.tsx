"use client";

import React, { useId } from "react";
import { BookMarked, ExternalLink } from "lucide-react";
import type { QuestionReference } from "@/shared/types/question";
import { bidi } from "@/shared/utils/bidi";
import { reader as t } from "@/i18n/ar/public";

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function QuestionReferencesList({ references }: { references: QuestionReference[] }) {
  const headingId = useId();
  const ordered = [...references]
    .filter((r) => isSafeHttpUrl(r.url))
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id);

  if (ordered.length === 0) return null;

  return (
    <section className="doc-references" aria-labelledby={headingId}>
      <div className="doc-references__head">
        <BookMarked size={18} aria-hidden />
        <h2 id={headingId} className="doc-article__heading">{t.references}</h2>
      </div>
      <ul className="doc-references__list">
        {ordered.map((ref) => (
          <li key={ref.id} className="doc-references__item">
            <a href={ref.url} target="_blank" rel="noopener noreferrer" className="doc-references__link">
              <span>{bidi(ref.title)}</span>
              <ExternalLink size={15} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
