"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { categoryService } from "@/services/categoryService";
import { Category, SubCategory } from "@/types/category";
import { notify } from "@/lib/notify";
import { questionService } from "@/services/questionService";
import { Question } from "@/types/question";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { QuestionRow } from "@/components/shared/QuestionRow";
import { CategoryIcon, categoryTone } from "@/components/shared/CategoryIcon";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { common, counts } from "@/i18n/ar/common";
import { topicPage as t } from "@/i18n/ar/public";
import { bidi } from "@/lib/bidi";

const CategoryDetailsPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const [category, setCategory] = useState<Category | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [catRes, quesRes] = await Promise.all([
          categoryService.getCategoryById(Number(id)),
          questionService.getQuestionsByCategory(Number(id)),
        ]);
        if (catRes.isSuccess) setCategory(catRes.data);
        if (quesRes.isSuccess) setQuestions(quesRes.data);
        if (!catRes.isSuccess) {
          notify.error(catRes.message);
          router.push("/");
        }
      } catch {
        notify.error(t.loadFailed);
        router.push("/");
      } finally {
        setLoading(false);
      }
    };
    if (id) loadData();
  }, [id, router]);

  const handleStartJourney = () => {
    if (questions.length > 0) {
      router.push(`/question/${questions[0].id}`);
    } else {
      notify.info(t.preparing);
    }
  };

  const modules = category?.subCategories ?? [];

  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="site-wrap site-main">
        {loading ? (
          <div className="flex justify-center py-24"><LoadingSpinner /></div>
        ) : category && (
          <>
            <nav aria-label={common.breadcrumb} className="crumbs">
              <Link href="/">{common.allTopics}</Link>
              <span aria-current="page">{bidi(category.name)}</span>
            </nav>

            <header className={`title-block ${categoryTone(category.id)}`}>
              <CategoryIcon name={category.name} size={44} />
              <div>
                <h1>{bidi(category.name)}</h1>
                <p>{category.description || t.fallbackDescription}</p>
              </div>
              <button type="button" onClick={handleStartJourney} className="btn">
                {t.startFirst} <ArrowLeft size={18} aria-hidden />
              </button>
            </header>

            <div className="split">
              <section aria-labelledby="modules-title" className="split__side">
                <h2 id="modules-title" className="section-title">{t.modules}</h2>
                {modules.length === 0 ? (
                  <div className="empty"><p>{t.noModules}</p></div>
                ) : (
                  <ul className="rows">
                    {modules.map((sub: SubCategory) => (
                      <li key={sub.id}>
                        <Link href={`/subcategory/${sub.id}`} className="row">
                          <span className="row__main row__title">{bidi(sub.name)}</span>
                          <ArrowLeft size={18} className="row__go" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section aria-labelledby="questions-title" className="min-w-0">
                <h2 id="questions-title" className="section-title">{counts.questions(questions.length)}</h2>
                {questions.length === 0 ? (
                  <div className="empty">
                    <p>{t.pending}</p>
                    <Link href="/questions" className="btn btn--sm btn--primary">{t.openBank}</Link>
                  </div>
                ) : (
                  <ol className="rows">
                    {questions.map((q, idx) => <QuestionRow key={q.id} question={q} number={idx + 1} show={["module"]} />)}
                  </ol>
                )}
              </section>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
};

export default CategoryDetailsPage;
