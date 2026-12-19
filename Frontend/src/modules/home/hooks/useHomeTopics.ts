import { useState } from "react";
import { categoryService } from "@/shared/services/category.service";
import { unwrap } from "@/lib/api/errors";
import { useQuery } from "@/shared/hooks/useQuery";
import { normalizeSearch } from "@/shared/utils/content";

const QUICK_FILTERS = ["C#", "ASP.NET", "SQL", "EF Core", "React"];

/** The topics of the home page and the search over them. */
export function useHomeTopics() {
  const topics = useQuery("topics", (signal) => unwrap(categoryService.getAll(true, signal)));
  const categories = topics.data ?? [];
  const loading = topics.loading && !topics.data;
  const [search, setSearch] = useState("");

  const matches = (term: string) => {
    const q = normalizeSearch(term);
    return categories.filter((cat) =>
      [cat.name, cat.description ?? "", ...(cat.subCategories ?? []).map((s) => s.name)]
        .some((text) => normalizeSearch(text).includes(q))
    );
  };
  const results = matches(search);
  const quickFilters = QUICK_FILTERS.filter((f) => matches(f).length > 0);
  const query = search.trim().toLowerCase();

  return { topics, categories, loading, search, setSearch, results, quickFilters, query };
}
