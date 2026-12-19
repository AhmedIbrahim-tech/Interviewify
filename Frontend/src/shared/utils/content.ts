import { bidi } from "@/shared/utils/bidi";

/** Arabic question content; original translations are never displayed. */
type Titled = { title: string; titleAr?: string | null };

export function questionTitle(q: Titled) {
  const arabic = q.titleAr?.trim();
  return arabic
    ? ({
        text: bidi(arabic)
          .replace(/(\w(?:\(\)|\?|\+))/g, "$1\u200E")
          .replace(/([A-Za-z0-9+#.*()[\]<>_/-]+)(?![\u200E\u2066-\u2069])(?=[؟،؛])/g, "$1\u200E"),
        dir: "rtl",
        lang: "ar",
      } as const)
    : ({ text: "سؤال دون عنوان", dir: "rtl", lang: "ar" } as const);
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
