import type { Metadata } from "next";
import QuestionDetailView from "@/modules/questions/views/QuestionDetailView";

export const metadata: Metadata = { title: "تفاصيل السؤال" };

export default function Page() {
    return <QuestionDetailView />;
}
