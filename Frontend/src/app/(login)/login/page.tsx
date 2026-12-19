import type { Metadata } from "next";
import { login } from "@/i18n/ar/public";
import LoginView from "@/modules/auth/views/LoginView";

export const metadata: Metadata = { title: login.title };

export default function Page() {
    return <LoginView />;
}
