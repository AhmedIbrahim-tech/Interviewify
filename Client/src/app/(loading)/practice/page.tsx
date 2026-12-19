import { Suspense } from "react";
import type { Metadata } from "next";
import { PracticeSession } from "@/features/practice/PracticeSession";
import { practice } from "@/i18n/ar/study";

export const metadata: Metadata = { title: practice.title };

export default function PracticePage() {
  return (
    <Suspense>
      <PracticeSession />
    </Suspense>
  );
}
