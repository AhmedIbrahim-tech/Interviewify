import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@/shared/hooks/useQuery";
import { readProgress, useProgress } from "@/shared/utils/progress";
import { loadSet } from "@/shared/utils/questionBank";
import type { Question } from "@/shared/types/question";
import { practice as t } from "@/i18n/ar/study";

export function usePracticeSession() {
  const set = useSearchParams().get("set") ?? "all";
  const progress = useProgress();
  // Ratings are read once, when the list is loaded, so rating a question does not reshuffle a review set.
  const session = useQuery(set, async (signal) => ({ set, list: await loadSet(set, readProgress(), signal) }), t.loadFailed);
  const loaded = session.data?.set === set ? session.data.list : null;
  const [repeated, setRepeated] = useState<{ set: string; list: Question[]; round: number } | null>(null);
  const again = repeated?.set === set ? repeated : null;
  const list = again?.list ?? loaded;
  const startRound = (next: Question[]) => setRepeated({ set, list: next, round: (again?.round ?? 0) + 1 });

  return {
    set,
    progress,
    session,
    loaded,
    again,
    list,
    startRound,
  };
}
