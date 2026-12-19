import { Suspense } from "react";
import type { Metadata } from "next";
import { PracticeView } from "@/modules/practice/views/PracticeView";
import { practice } from "@/i18n/ar/study";

export const metadata: Metadata = { title: practice.title };

export default function PracticePage() {
  return (
    <Suspense>
      <PracticeView />
    </Suspense>
  );
}
