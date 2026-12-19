import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import CategoryManagementView from "@/modules/dashboard/categories/views/CategoryManagementView";

export const metadata: Metadata = {
    title: t.nav.categories,
    description: t.metaDescription,
};

export default function Page() {
    return <CategoryManagementView />;
}
