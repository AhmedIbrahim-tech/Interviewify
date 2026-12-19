import { bidi } from "@/shared/utils/bidi";

/** Arabic-first reading of question content; the English source is only a fallback. */
type Titled = { title: string; titleAr?: string | null };

export function questionTitle(q: Titled) {
  const arabic = q.titleAr?.trim();
  return arabic ? ({ text: bidi(arabic), dir: "rtl", lang: "ar" } as const) : ({ text: q.title, dir: "ltr", lang: "en" } as const);
}

/** Folds case, Arabic diacritics and the common letter variants so searches forgive spelling. */
export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640`]/g, "")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();
}

/** Every word of the query must appear somewhere in the fields (Arabic text or English technical terms). */
export function matchesSearch(query: string, fields: (string | null | undefined)[]): boolean {
  const haystack = normalizeSearch(fields.filter(Boolean).join(" "));
  return normalizeSearch(query).split(/\s+/).every((word) => haystack.includes(word));
}
