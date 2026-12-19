# Product experience proposal

**Status: waiting for owner approval. None of this is implemented.** Visual identity (DESIGN.md) stays; Arabic-first, RTL.

## 1. What the product is today (measured)

| Fact | Evidence |
|---|---|
| 73 questions, 6 categories, 20 modules (2–7 questions each) | database export |
| Answers are flashcard-sized: median 188 characters, longest 259; no code blocks, no lists | database export |
| Level tags are skewed: 1 Fresh, 35 Junior, 20 Mid, 17 Senior. The seeder assigns Junior when none is given | `DbSeeder.cs` |
| All questions share one `CreatedAt`; all `DisplayOrder` values are 0; category descriptions are empty | database export |
| The list API ignored every filter and page parameter (fixed in the code, live after an API restart) | verified against the running API |
| Drafts could never appear in the admin list (same fix covers this) | `QuestionService` / repository |
| Anyone can read a draft by id | `QuestionsController.GetById` |

## 2. Problems

1. The answer is on screen as soon as a question opens, so nothing trains recall.
2. Four overlapping list pages (home, bank, category, module) that behave differently.
3. Nothing remembers where the reader stopped or what they found hard.
4. Module order is accidental.
5. The content is too thin for a reading-first "handbook" experience.

## 3. Directions compared

| Direction | Good for | Cost and risk |
|---|---|---|
| A. Handbook (reading-first chapters) | deep study | answers are too short to fill it |
| **B. Study and practice on the same sets (recommended)** | recall, quick revision, and reading | no backend change needed at this size |
| C. Guided paths by role or level | beginners | needs curated order and better level data |
| D. Accounts with spaced repetition | long-term learners | sign-up, new tables, new API |

## 4. Proposed structure (direction B)

A **set** is a module, a category, a level, or "my weak questions". Any set can be **studied** (all questions with collapsible answers on one page) or **practised** (question only, answer it, reveal, mark: knew it / unsure / missed).

| Current | Proposed |
|---|---|
| `/` categories, search, level ladder | `/` resume where you stopped, search, topic map with your coverage per module |
| `/questions` flat paged list | `/questions` one explorer grouped by category and module; search; level, topic and my-status filters |
| `/category/[id]` modules plus every question | `/category/[id]` topic overview: modules with progress, "practise this topic" |
| `/subcategory/[id]` paged list | `/subcategory/[id]` the module chapter: study view, "practise this module" |
| `/question/[id]` reader | same URL; previous/next follow the set you came from; same-module questions as related |
| none | `/practice?set=…` focused session with an end summary |
| none | `/review` unsure and missed questions |

Navigation: **الموضوعات · بنك الأسئلة · مراجعتي (count)**, then theme and sign-in. Existing URLs keep working.

## 5. Question page

Question large; level and position; answer shown in study, hidden in practice with one "show answer" action; self-rating after reveal; previous/next inside the set. Longer answers follow one Markdown outline written by admins: short answer, why, code example, follow-up questions. No schema change.

## 6. Journeys

- **Night before:** home → level → practise 15 → review the missed ones.
- **Learning a topic:** home → module → study → practise the module.
- **Returning:** home → resume, or review.
- **Quick lookup:** search a term → question.
- **Admin:** write → preview → publish or draft; order modules.

## 7. Changes required

| Change | Backend | Database | Phase |
|---|---|---|---|
| Study, practice, review, resume (stored in the browser) | none | none | 1 |
| Grouped explorer and search | none (loads the bank once; revisit near 500 questions) | none | 1 |
| Hide drafts from anonymous `GET /questions/{id}` | small | none | 1 |
| Manual question order | DTO and endpoint | new column (migration, needs approval) | 2 |
| Progress across devices | sign-up and progress API | new table | 3, only if wanted |

Phase 1 limit: progress lives in one browser and is lost if its storage is cleared.

## 8. Plan

1. Progress store and practice session.
2. Module chapter and topic overview.
3. Explorer and home.
4. Review page.
5. Verification: keyboard, screen reader labels, RTL, 320–1920px, both themes.
