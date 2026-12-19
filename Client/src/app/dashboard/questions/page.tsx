import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import QuestionManagementPage from "@/features/dashboard/pages/QuestionManagementPage";

export const metadata: Metadata = {
    title: { absolute: `${t.nav.questions} | ${t.brand}` },
    description: t.metaDescription,
};

export default function Page() {
    return <QuestionManagementPage />;
}
