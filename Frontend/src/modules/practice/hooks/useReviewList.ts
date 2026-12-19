import { useEffect } from "react";
import { useQuery } from "@/shared/hooks/useQuery";
import { needsReview, pruneRatings, rateQuestion, useProgress } from "@/shared/utils/progress";
import { loadByIds, reviewIds } from "@/shared/utils/questionBank";
import { review as t } from "@/i18n/ar/study";

export function useReviewList() {
  const progress = useProgress();
  const ids = reviewIds(progress);
  const result = useQuery(ids.join(","), (signal) => loadByIds(ids, signal), t.loadFailed);

  useEffect(() => {
    if (result.loading || result.error || !result.data) return;
    const activeIds = new Set(result.data.map((q) => Number(q.id)));
    const stale = ids.filter((id) => !activeIds.has(id)).map(String);
    if (stale.length > 0) pruneRatings(stale);
  }, [ids, result.data, result.error, result.loading]);

  // The loaded list may be a step behind the ratings; show only what is still due.
  const due = (result.data ?? []).filter((q) => needsReview(progress.ratings[String(q.id)]));

  return {
    progress,
    ids,
    result,
    due,
    markKnown: (id: number | string) => rateQuestion(id, "known"),
  };
}
