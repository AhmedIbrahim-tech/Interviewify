import { categoryService } from "@/services/categoryService";
import { questionService } from "@/services/questionService";
import type { Category } from "@/types/category";
import type { Question } from "@/types/question";

/** Every published question, with answers, for the given categories. */
export async function loadQuestions(categories: Category[]): Promise<Question[]> {
  const responses = await Promise.all(categories.map((c) => questionService.getQuestionsByCategory(Number(c.id))));
  return responses.flatMap((res) => {
    if (!res.isSuccess) throw new Error(res.message);
    return res.data;
  });
}

export async function loadBank() {
  const categories = await categoryService.getAllCategories(true);
  if (!categories.isSuccess) throw new Error(categories.message);
  return { categories: categories.data, questions: await loadQuestions(categories.data) };
}
