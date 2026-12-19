import type { Metadata } from "next";
import { bank } from "@/i18n/ar/public";
import QuestionsBankView from "@/modules/questions/views/QuestionsBankView";

export const metadata: Metadata = { title: bank.title };

export default function Page() {
  return <QuestionsBankView />;
}
