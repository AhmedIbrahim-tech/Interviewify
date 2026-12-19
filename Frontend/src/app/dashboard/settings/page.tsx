import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import SettingsView from "@/modules/account/views/SettingsView";

export const metadata: Metadata = {
    title: t.nav.settings,
    description: t.metaDescription,
};

export default function Page() {
    return <SettingsView />;
}
