import type { Metadata } from "next";
import { common } from "@/i18n/ar/common";
import CategoryDetailsView from "@/modules/catalog/views/CategoryDetailsView";

export const metadata: Metadata = { title: common.topic };

export default function Page() {
    return <CategoryDetailsView />;
}
