import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import QuestionManagementView from "@/modules/dashboard/questions/views/QuestionManagementView";

export const metadata: Metadata = {
    title: t.nav.questions,
    description: t.metaDescription,
};

export default function Page() {
    return <QuestionManagementView />;
}
