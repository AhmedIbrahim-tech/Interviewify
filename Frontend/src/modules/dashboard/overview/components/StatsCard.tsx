import Link from 'next/link';

/** One entry of the dashboard count strip: a number and what it counts, linking to the list. */
export function StatsCard({ title, value, href }: { title: string; value: number; href: string }) {
    return (
        <Link href={href} className="count">
            <b>{value}</b>
            <span>{title}</span>
        </Link>
    );
}
