import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { questionService } from "@/shared/services/question.service";
import { subCategoryService } from "@/shared/services/subCategory.service";
import { unwrap } from "@/lib/api/errors";
import { useQuery } from "@/shared/hooks/useQuery";
import { getQuestionLevelRank } from "@/shared/constants/questionLevels";
import { siteConfig } from "@/shared/config/site";
import { common } from "@/i18n/ar/common";
import { modulePage as t } from "@/i18n/ar/public";

export function useSubCategoryQuestions() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const chapter = useQuery(String(id), async (signal) => {
    const [subCategory, questions] = await Promise.all([
      unwrap(subCategoryService.getById(Number(id), signal), t.loadFailed),
      unwrap(questionService.getBySubCategory(Number(id), signal), t.loadFailed),
    ]);
    return { subCategory, questions };
  }, t.loadFailed);

  const loaded = chapter.data && String(chapter.data.subCategory.id) === String(id) ? chapter.data : null;
  const subCategory = loaded?.subCategory ?? null;
  const all = loaded?.questions ?? [];
  const status = chapter.error ? ("failed" as const) : loaded ? ("ready" as const) : ("loading" as const);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());

  const levelParam = parseInt(searchParams.get("level") ?? "", 10);
  const levelFilter = Number.isNaN(levelParam) ? null : levelParam;

  const questions = levelFilter === null ? all : all.filter((q) => getQuestionLevelRank(q.level) === levelFilter + 1);
  const allOpen = questions.length > 0 && questions.every((q) => open.has(String(q.id)));
  const categoryId = subCategory?.categoryId ?? all[0]?.categoryId;
  const categoryName = all[0]?.categoryName ?? common.topic;
  const moduleName = subCategory?.name ?? all[0]?.subCategoryName ?? common.module;

  useEffect(() => {
    if (subCategory?.name) {
      document.title = `${subCategory.name} | ${siteConfig.name}`;
    }
  }, [subCategory?.name]);

  const setItem = (key: string, isOpen: boolean) =>
    setOpen((current) => {
      if (current.has(key) === isOpen) return current;
      const next = new Set(current);
      if (isOpen) next.add(key);
      else next.delete(key);
      return next;
    });

  return {
    id,
    chapter,
    subCategory,
    all,
    status,
    open,
    setOpen,
    setItem,
    levelFilter,
    questions,
    allOpen,
    categoryId,
    categoryName,
    moduleName,
    hrefFor: (level: number | null) => (level === null ? `/subcategory/${id}` : `/subcategory/${id}?level=${level}`),
  };
}
