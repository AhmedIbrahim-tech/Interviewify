import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { questionService } from "@/shared/services/question.service";
import { unwrap } from "@/lib/api/errors";
import { useQuery } from "@/shared/hooks/useQuery";
import { matchesSearch, questionTitle } from "@/shared/utils/content";
import { isStudied, rememberQuestion, toggleStudied, useProgress } from "@/shared/utils/progress";
import { answerVisibilityPref, sidebarCollapsedPref } from "@/shared/utils/readerPreferences";
import { siteConfig } from "@/shared/config/site";
import { reader as t } from "@/i18n/ar/public";

export function useQuestionReader() {
  const { id } = useParams();
  const page = useQuery(String(id), async (signal) => {
    const question = await unwrap(questionService.getById(Number(id), signal), t.loadFailed);
    // A category with a fixed order is read through as a whole; topics must not break the sequence.
    const siblings = question.displayOrder != null
      ? questionService.getByCategory(question.categoryId, signal)
      : questionService.getBySubCategory(question.subCategoryId, signal);
    // The list is a convenience: the question is still readable without it.
    return { question, siblings: await unwrap(siblings).catch(() => []) };
  }, t.loadFailed);

  const loaded = page.data && String(page.data.question.id) === String(id) ? page.data : null;
  const question = loaded?.question ?? null;
  const siblings = useMemo(() => loaded?.siblings ?? [], [loaded?.siblings]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarCollapsed = sidebarCollapsedPref.usePreference();
  const answerVisible = answerVisibilityPref.usePreference();
  const [sidebarSearch, setSidebarSearch] = useState("");
  const progress = useProgress();

  const readId = question?.id;
  useEffect(() => {
    if (readId !== undefined) rememberQuestion(readId);
  }, [readId]);

  useEffect(() => {
    if (question) {
      document.title = `${questionTitle(question).text} | ${siteConfig.name}`;
    }
  }, [question]);

  const filteredSiblings = useMemo(() => {
    const term = sidebarSearch.trim();
    if (!term) return siblings;
    return siblings.filter((s) => matchesSearch(term, [s.titleAr]));
  }, [siblings, sidebarSearch]);

  const studiedCount = useMemo(
    () => siblings.filter((s) => isStudied(progress, s.id)).length,
    [siblings, progress],
  );
  const studiedPct = siblings.length > 0 ? Math.round((studiedCount / siblings.length) * 100) : 0;
  const studied = question ? isStudied(progress, question.id) : false;
  const handleToggleStudied = () => {
    if (question) toggleStudied(question.id);
  };

  const currentIndex = siblings.findIndex((s) => String(s.id) === String(id));
  const nextQuestion = currentIndex !== -1 && currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;
  const prevQuestion = currentIndex !== -1 && currentIndex > 0 ? siblings[currentIndex - 1] : null;

  return {
    id,
    page,
    question,
    siblings,
    filteredSiblings,
    loading: page.loading,
    isSidebarOpen,
    setIsSidebarOpen,
    sidebarCollapsed,
    toggleSidebarCollapsed: sidebarCollapsedPref.toggle,
    answerVisible,
    toggleAnswerVisible: answerVisibilityPref.toggle,
    sidebarSearch,
    setSidebarSearch,
    progress,
    studied,
    studiedCount,
    studiedPct,
    handleToggleStudied,
    currentIndex,
    nextQuestion,
    prevQuestion,
  };
}
