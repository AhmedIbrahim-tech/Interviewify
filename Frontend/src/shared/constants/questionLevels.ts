export type QuestionLevel = 'Fresh' | 'Junior' | 'MidLevel' | 'Senior' | 'Expert';

/** Backend enum values for API query params */
export const QUESTION_LEVEL_VALUES: Record<QuestionLevel, number> = {
  Fresh: 0,
  Junior: 1,
  MidLevel: 2,
  Senior: 3,
  Expert: 4,
};

export const QUESTION_LEVELS: { value: QuestionLevel; label: string }[] = [
  { value: 'Fresh', label: 'حديث التخرج' },
  { value: 'Junior', label: 'مبتدئ' },
  { value: 'MidLevel', label: 'متوسط' },
  { value: 'Senior', label: 'متقدم' },
  { value: 'Expert', label: 'خبير' },
];

export function resolveQuestionLevel(level: QuestionLevel | string | number | null | undefined): QuestionLevel | null {
  if (level == null || level === '') return null;
  if (typeof level === 'number') {
    const entry = Object.entries(QUESTION_LEVEL_VALUES).find(([, v]) => v === level);
    return (entry?.[0] as QuestionLevel | undefined) ?? null;
  }
  return level in QUESTION_LEVEL_VALUES ? (level as QuestionLevel) : null;
}

export function getQuestionLevelLabel(level: QuestionLevel | string | number | null | undefined): string {
  if (level == null || level === '') return '';
  const resolved = resolveQuestionLevel(level);
  if (!resolved) return String(level);
  return QUESTION_LEVELS.find((l) => l.value === resolved)?.label ?? String(level);
}

/** 1 (Fresh) to 5 (Expert); 0 when unknown. Accepts the API's enum name or number. */
export function getQuestionLevelRank(level: QuestionLevel | string | number | null | undefined): number {
  const resolved = resolveQuestionLevel(level);
  return resolved ? QUESTION_LEVEL_VALUES[resolved] + 1 : 0;
}
