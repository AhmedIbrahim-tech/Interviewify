import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import OverviewView from "@/modules/dashboard/overview/views/OverviewView";

export const metadata: Metadata = {
    title: { absolute: `${t.home.title} | ${t.brand}` },
    description: t.metaDescription,
};

export default function Page() {
    return <OverviewView />;
}
