import Image from 'next/image';
import { getFileUrl } from '@/lib/api/api';

/** Profile picture, or the first letter of the name. Decorative: the name is always shown or labelled nearby. */
export function Avatar({ name, src, large }: { name?: string; src?: string | null; large?: boolean }) {
    return (
        <span className={`avatar ${large ? 'avatar--lg' : ''}`} aria-hidden>
            {src ? <Image src={getFileUrl(src)} alt="" fill className="object-cover" unoptimized /> : (name?.trim().charAt(0) || '?')}
        </span>
    );
}
