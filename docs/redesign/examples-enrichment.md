# Practical Examples Enrichment Log (T46)

Last updated: 2026-12-19

## Historical enrichment (12 published questions · 24 examples; superseded below)

All existing question titles, answers, and publication statuses were preserved unchanged.

| Question ID | Category | Topic | Examples Added | Types |
|---|---|---|---|---|
| 1 | C# | Value Types vs Reference Types | 2 | `CodeExample`, `CommonMistakes` |
| 3 | C# | SOLID Principles | 2 | `PracticalExample`, `CommonMistakes` |
| 4 | C# | `Task.Run` vs `async/await` | 2 | `CodeExample`, `RealWorldScenario` |
| 5 | ASP.NET Core | Request Pipeline & Middleware | 2 | `CodeExample`, `CommonMistakes` |
| 6 | ASP.NET Core | Service Lifetimes in DI | 2 | `PracticalExample`, `CommonMistakes` |
| 7 | Entity Framework | `IQueryable` vs `IEnumerable` | 2 | `CodeExample`, `CommonMistakes` |
| 8 | SQL & Database | `INNER JOIN` vs `LEFT JOIN` | 2 | `PracticalExample`, `CommonMistakes` |
| 9 | JavaScript & Frontend | Event Loop & async code | 2 | `CodeExample`, `CommonMistakes` |
| 10 | System Design & Architecture | Clean Architecture Layers | 2 | `PracticalExample`, `CommonMistakes` |
| 41 | Entity Framework | N+1 Query Problem | 2 | `PracticalExample`, `CommonMistakes` |
| 51 | SQL & Database | Clustered vs Non-clustered Index | 2 | `CodeExample`, `CommonMistakes` |
| 60 | JavaScript & Frontend | React `useState` & `useEffect` | 2 | `CodeExample`, `CommonMistakes` |

## Historical missing coverage (superseded below)

- **Published questions (`Id`: `2`, `11–40`, `42–50`, `52–59`, `61–73`)**: currently have no `QuestionExamples` rows; Question Reader cleanly omits the `"أمثلة تطبيقية"` section without empty containers.
- **Draft questions (`Id`: `74–93`)**: preserved as drafts (`IsActive = 0`), not auto-published, awaiting owner content review and optional example enrichment.


## Current verified database coverage — Codex 2026-12-19
93/93 questions now have examples (105 total); 73 published and 20 drafts preserved. Added 81 contextual Arabic examples, including Boxing/Unboxing ID 11. Reviewed prior 24 and corrected five examples without changing IDs. Development seed resource: Backend/Infrastructure/Data/QuestionExamples.seed.json; idempotent title-based QuestionExampleSeeder skips questions with existing curated examples. Backup checksum and RESTORE VERIFYONLY succeeded before insertion. C# boxing/copy semantics and corrected SQL aggregation executed successfully; other illustrative code reviewed in context, not all snippets compiled as standalone programs.
