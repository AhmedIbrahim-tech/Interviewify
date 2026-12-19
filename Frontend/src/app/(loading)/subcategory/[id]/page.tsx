import type { Metadata } from "next";
import { common } from "@/i18n/ar/common";
import SubCategoryQuestionsView from "@/modules/catalog/views/SubCategoryQuestionsView";

export const metadata: Metadata = { title: common.module };

export default function Page() {
    return <SubCategoryQuestionsView />;
}
