import { usePathname } from "next/navigation";
import { categoryService } from "@/shared/services/category.service";
import { questionService } from "@/shared/services/question.service";
import { unwrap } from "@/lib/api/errors";
import { bankQuery, patchQuery, type QueryPatch } from "@/shared/utils/listQuery";
import { useQuery } from "@/shared/hooks/useQuery";
import { usePageInRange, useSearchBox, useUrlQuery } from "@/shared/hooks/useUrlQuery";
import { bank as t } from "@/i18n/ar/public";

/** The public question bank: filters in the URL, the matching page and the topic options. */
export function useQuestionBank() {
  const pathname = usePathname();
  const { params, setQuery } = useUrlQuery();
  const { draft, setDraft } = useSearchBox();
  const query = bankQuery(params);
  const level = query.level ?? null;

  const topics = useQuery("topics", (signal) => unwrap(categoryService.getAll(true, signal)));
  const result = useQuery(JSON.stringify(query), (signal) => unwrap(questionService.getPaged(query, signal), t.loadFailed));
  const data = result.data;
  usePageInRange(query.page, data?.totalPages, result.loading);

  const hrefFor = (patch: QueryPatch) => pathname + patchQuery(params.toString(), patch);
  const loading = result.loading && !data;

  return { pathname, setQuery, draft, setDraft, query, level, topics, result, data, hrefFor, loading };
}
