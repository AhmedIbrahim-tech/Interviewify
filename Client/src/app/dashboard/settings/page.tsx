import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import SettingsPage from "@/features/dashboard/pages/SettingsPage";

export const metadata: Metadata = {
    title: { absolute: `${t.nav.settings} | ${t.brand}` },
    description: t.metaDescription,
};

export default function Page() {
    return <SettingsPage />;
}
