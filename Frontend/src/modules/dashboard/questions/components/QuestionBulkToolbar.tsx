import { CircleCheck, CircleDashed, FolderInput, Gauge, Tag, Trash2 } from 'lucide-react';
import { BulkActionsToolbar, type BulkAction } from '@/shared/components/BulkActionsToolbar';
import { t } from '@/i18n/ar/dashboard';
import type { QuestionBulkState } from '@/modules/dashboard/questions/hooks/useQuestionBulkActions';

export function QuestionBulkToolbar({ bulk }: { bulk: QuestionBulkState }) {
    const labels = t.questions.bulk.actions;
    const actions: BulkAction[] = [
        { id: 'publish', label: labels.publish, icon: <CircleCheck size={16} aria-hidden />, tone: 'primary', onClick: () => bulk.open('publish') },
        { id: 'unpublish', label: labels.unpublish, icon: <CircleDashed size={16} aria-hidden />, onClick: () => bulk.open('unpublish') },
        { id: 'level', label: labels.level, icon: <Gauge size={16} aria-hidden />, onClick: () => bulk.open('level') },
        { id: 'topic', label: labels.topic, icon: <Tag size={16} aria-hidden />, onClick: () => bulk.open('topic') },
        { id: 'move', label: labels.move, icon: <FolderInput size={16} aria-hidden />, onClick: () => bulk.open('move') },
        { id: 'delete', label: labels.delete, icon: <Trash2 size={16} aria-hidden />, tone: 'danger', onClick: () => bulk.open('delete') },
    ];

    return (
        <BulkActionsToolbar
            count={bulk.selection.count}
            countLabel={t.questions.bulk.selected}
            actions={actions}
            onClear={bulk.selection.clear}
        />
    );
}
