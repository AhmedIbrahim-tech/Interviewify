import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import UserManagementPage from "@/features/dashboard/pages/UserManagementPage";

export const metadata: Metadata = {
    title: { absolute: `${t.nav.users} | ${t.brand}` },
    description: t.metaDescription,
};

export default function Page() {
    return <UserManagementPage />;
}
