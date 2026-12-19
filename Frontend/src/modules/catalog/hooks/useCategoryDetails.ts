import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { categoryService } from "@/shared/services/category.service";
import { questionService } from "@/shared/services/question.service";
import { unwrap } from "@/lib/api/errors";
import { useQuery } from "@/shared/hooks/useQuery";
import { notify } from "@/shared/utils/notify";
import { siteConfig } from "@/shared/config/site";
import { topicPage as t } from "@/i18n/ar/public";

export function useCategoryDetails() {
  const { id } = useParams();
  const router = useRouter();
  const topic = useQuery(String(id), async (signal) => {
    const [category, questions] = await Promise.all([
      unwrap(categoryService.getById(Number(id), signal), t.loadFailed),
      unwrap(questionService.getByCategory(Number(id), signal), t.loadFailed),
    ]);
    return { category, questions };
  }, t.loadFailed);

  const category = topic.data && String(topic.data.category.id) === String(id) ? topic.data.category : null;
  const questions = category ? topic.data!.questions : [];

  useEffect(() => {
    if (category) {
      document.title = `${category.name} | ${siteConfig.name}`;
    }
  }, [category]);

  useEffect(() => {
    if (!topic.error) return;
    notify.error(topic.error.message);
    router.replace("/");
  }, [topic.error, router]);

  const handleStartJourney = () => {
    if (questions.length > 0) {
      router.push(`/question/${questions[0].id}`);
    } else {
      notify.info(t.preparing);
    }
  };

  return {
    id,
    category,
    questions,
    loading: topic.loading,
    modules: category?.subCategories ?? [],
    handleStartJourney,
  };
}
