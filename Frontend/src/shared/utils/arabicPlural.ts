export interface ArabicPluralForms {
  zero: string;
  one: string;
  two: string;
  /** 3 to 10 */
  few: string;
  /** 11 to 99 */
  many: string;
  /** 100 and above (defaults to `many` when omitted) */
  other?: string;
}

const arPluralRules = new Intl.PluralRules("ar");

/** Formats an integer count using standard Arabic grammatical pluralization rules. */
export function arabicCount(forms: ArabicPluralForms): (n: number) => string {
  return (n: number): string => {
    const count = Math.max(0, Math.trunc(n));
    const category = arPluralRules.select(count);
    if (category === "zero") return forms.zero;
    if (category === "one") return forms.one;
    if (category === "two") return forms.two;
    if (category === "few") return `${count} ${forms.few}`;
    if (category === "many") return `${count} ${forms.many}`;
    return `${count} ${forms.other ?? forms.many}`;
  };
}

export const formatExamplesCount = arabicCount({
  zero: "لا توجد أمثلة",
  one: "مثال واحد",
  two: "مثالان",
  few: "أمثلة",
  many: "مثالًا",
  other: "مثال",
});
