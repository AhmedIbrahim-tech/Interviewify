import type { Metadata } from "next";
import { ReviewPage } from "@/features/practice/ReviewPage";
import { review } from "@/i18n/ar/study";

export const metadata: Metadata = { title: review.title };

export default function Page() {
  return <ReviewPage />;
}
