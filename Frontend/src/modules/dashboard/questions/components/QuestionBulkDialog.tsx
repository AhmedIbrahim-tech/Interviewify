import { ConfirmModal } from '@/shared/components/ConfirmModal';
import { CustomSelect } from '@/shared/components/CustomSelect';
import { QUESTION_LEVELS, type QuestionLevel } from '@/shared/constants/questionLevels';
import { bidiSafe, t } from '@/i18n/ar/dashboard';
import type { QuestionBulkState } from '@/modules/dashboard/questions/hooks/useQuestionBulkActions';

/** The one confirmation for a whole bulk operation, with the choice it needs. */
export function QuestionBulkDialog({ bulk, categories }: { bulk: QuestionBulkState; categories: { value: string; label: string }[] }) {
    const { pending } = bulk;
    if (!pending) return null;
    const { operation } = pending;
    const text = t.questions.bulk;

    return (
        <ConfirmModal
            isOpen
            onClose={bulk.close}
            onConfirm={bulk.confirm}
            title={text.titles[operation]}
            message={text.confirm(operation, bulk.selection.count)}
            confirmText={text.actions[operation]}
            cancelText={t.common.cancel}
            type={operation === 'delete' ? 'danger' : 'info'}
            busy={bulk.busy}
            confirmDisabled={!bulk.ready}
        >
            {operation === 'level' && (
                <CustomSelect
                    label={t.questions.level}
                    placeholder={text.chooseLevel}
                    options={QUESTION_LEVELS}
                    value={pending.level ?? ''}
                    onChange={(value) => bulk.setLevel(value as QuestionLevel)}
                />
            )}
            {bulk.picksTopic && (
                <>
                    {!bulk.keepsCategory && (
                        <>
                            {operation === 'topic' && <p>{text.mixedCategories}</p>}
                            <CustomSelect
                                label={t.questions.category}
                                placeholder={t.questions.selectCategory}
                                options={categories.map((o) => ({ ...o, label: bidiSafe(o.label) }))}
                                value={String(bulk.categoryId ?? '')}
                                onChange={(value) => bulk.setCategory(Number(value))}
                            />
                        </>
                    )}
                    <CustomSelect
                        label={t.questions.module}
                        placeholder={!bulk.categoryId ? t.questions.selectCategoryFirst : bulk.topicsLoading ? t.common.loading : t.questions.selectModule}
                        options={bulk.topics.map((o) => ({ ...o, label: bidiSafe(o.label) }))}
                        value={String(pending.subCategoryId ?? '')}
                        onChange={(value) => bulk.setTopic(Number(value))}
                        disabled={!bulk.categoryId || bulk.topicsLoading}
                        error={bulk.topicsError}
                    />
                </>
            )}
        </ConfirmModal>
    );
}
