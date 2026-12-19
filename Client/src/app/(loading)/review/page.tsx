import type { Metadata } from "next";
import { ReviewView } from "@/modules/practice/views/ReviewView";
import { review } from "@/i18n/ar/study";

export const metadata: Metadata = { title: review.title };

export default function Page() {
  return <ReviewView />;
}
