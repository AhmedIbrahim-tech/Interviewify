import type { Metadata } from "next";
import { t } from "@/i18n/ar/dashboard";
import SettingsView from "@/modules/account/views/SettingsView";

export const metadata: Metadata = {
    title: { absolute: `${t.nav.settings} | ${t.brand}` },
    description: t.metaDescription,
};

export default function Page() {
    return <SettingsView />;
}
