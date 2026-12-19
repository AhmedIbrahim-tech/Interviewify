'use client';

import { DashboardAuthGuard } from '@/shared/layouts/DashboardAuthGuard';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <DashboardAuthGuard>{children}</DashboardAuthGuard>;
}
