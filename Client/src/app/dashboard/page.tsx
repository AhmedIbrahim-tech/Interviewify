import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import DashboardHome from "@/features/dashboard/pages/DashboardHome";

export const metadata: Metadata = {
    title: { absolute: `${t.home.title} | ${t.brand}` },
    description: t.metaDescription,
};

export default function Page() {
    return <DashboardHome />;
}
