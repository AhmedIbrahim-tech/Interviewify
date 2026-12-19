export type QuestionLevel = 'Fresh' | 'Junior' | 'MidLevel' | 'Senior';

/** Backend enum values for API query params */
export const QUESTION_LEVEL_VALUES: Record<QuestionLevel, number> = {
  Fresh: 0,
  Junior: 1,
  MidLevel: 2,
  Senior: 3,
};

export const QUESTION_LEVELS: { value: QuestionLevel; label: string }[] = [
  { value: 'Fresh', label: 'حديث التخرج' },
  { value: 'Junior', label: 'مبتدئ' },
  { value: 'MidLevel', label: 'متوسط' },
  { value: 'Senior', label: 'خبير' },
];

export function getQuestionLevelLabel(level: QuestionLevel | string | number | null | undefined): string {
  if (level == null || level === '') return '';
  if (typeof level === 'number') {
    const entry = Object.entries(QUESTION_LEVEL_VALUES).find(([, v]) => v === level);
    return entry ? QUESTION_LEVELS.find((l) => l.value === entry[0])?.label ?? String(level) : String(level);
  }
  const found = QUESTION_LEVELS.find((l) => l.value === level);
  return found?.label ?? String(level);
}

/** 1 (Fresh) to 4 (Senior); 0 when unknown. Accepts the API's enum name or number. */
export function getQuestionLevelRank(level: QuestionLevel | string | number | null | undefined): number {
  if (level == null || level === '') return 0;
  const value = typeof level === 'number' ? level : QUESTION_LEVEL_VALUES[level as QuestionLevel];
  return value == null ? 0 : value + 1;
}
