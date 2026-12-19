import { Dialog } from '@/shared/components/ui/Dialog';
import { Avatar } from '@/shared/components/Avatar';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { t, roleLabel } from '@/i18n/ar/dashboard';
import type { User } from '@/shared/types/user';

export function UserViewDialog({ viewingUser, onClose }: { viewingUser: User | null; onClose: () => void }) {
    return (
        <Dialog open={viewingUser !== null} onClose={onClose} title={<span dir="auto">{viewingUser?.fullName}</span>}>
            <div className="dialog__body">
                {viewingUser && (
                    <>
                        <Avatar name={viewingUser.fullName} src={viewingUser.profilePicture} large />
                        <dl className="facts">
                            <dt>{t.users.email}</dt><dd><bdi dir="ltr">{viewingUser.email}</bdi></dd>
                            <dt>{t.users.role}</dt><dd>{roleLabel(viewingUser.role)}</dd>
                            <dt>{t.users.state}</dt><dd><StatusBadge label={viewingUser.status === 'Active' ? t.status.active : t.status.suspended} variant={viewingUser.status === 'Active' ? 'success' : 'danger'} /></dd>
                            <dt>{t.users.userId}</dt><dd>{viewingUser.id}</dd>
                        </dl>
                    </>
                )}
            </div>
            <div className="dialog__foot">
                <button type="button" className="btn" onClick={onClose}>{t.common.close}</button>
            </div>
        </Dialog>
    );
}
