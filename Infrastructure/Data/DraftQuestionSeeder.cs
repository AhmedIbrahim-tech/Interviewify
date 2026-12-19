using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.Data;

/// <summary>
/// Sample draft questions for reviewing the dashboard. It only inserts, never publishes, and skips
/// a question whose English title already exists in the module, so it is safe to run again.
/// </summary>
public static class DraftQuestionSeeder
{
    private sealed record Draft(string Category, string Module, QuestionLevel Level, string Title, string TitleAr, string Answer, string AnswerAr);

    public static async Task<(int Added, int Skipped)> SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var modules = await context.SubCategories.Include(s => s.Category).ToListAsync();
        var existing = (await context.Questions.Select(q => new { q.SubCategoryId, q.Title }).ToListAsync())
            .Select(q => (q.SubCategoryId, q.Title))
            .ToHashSet();

        var added = 0;
        foreach (var draft in Drafts)
        {
            var module = modules.FirstOrDefault(m => m.Name == draft.Module && m.Category.Name == draft.Category)
                ?? throw new InvalidOperationException($"Module '{draft.Category} / {draft.Module}' does not exist.");
            if (existing.Contains((module.Id, draft.Title))) continue;

            context.Questions.Add(new Question
            {
                CategoryId = module.CategoryId,
                SubCategoryId = module.Id,
                Level = draft.Level,
                Title = draft.Title,
                TitleAr = draft.TitleAr,
                Answer = draft.Answer,
                AnswerAr = draft.AnswerAr,
                IsActive = false,
            });
            added++;
        }
        await context.SaveChangesAsync();
        return (added, Drafts.Length - added);
    }

    private static readonly Draft[] Drafts =
    [
        new("C#", "Language Basics", QuestionLevel.Fresh,
            "What is the difference between const and readonly in C#?",
            "ما الفرق بين `const` و `readonly` في C#؟",
            "A `const` is fixed at compile time and its value is copied into the calling code. A `readonly` field is assigned at declaration or in a constructor, so its value can differ per instance and is read at runtime.",
            "قيمة `const` تُحدَّد وقت الـ compile وتُنسخ داخل الكود الذي يستخدمها.\n\nأما حقل `readonly` فيُسند عند التعريف أو داخل الـ constructor، لذلك يمكن أن تختلف قيمته من instance لآخر وتُقرأ وقت التشغيل."),
        new("C#", "Async/Await & Threading", QuestionLevel.Senior,
            "Why is async void risky, and when is it acceptable?",
            "لماذا يُعد `async void` خطرًا، ومتى يكون مقبولًا؟",
            "The caller cannot await an `async void` method or catch its exceptions, which are raised on the synchronization context and can crash the process. It is acceptable only for event handlers.",
            "لا يستطيع المستدعي عمل `await` لدالة `async void` ولا التقاط الـ exceptions الصادرة منها، فتظهر على الـ synchronization context وقد تُسقط العملية بالكامل.\n\nالاستخدام المقبول الوحيد هو الـ event handlers."),
        new("C#", "LINQ & Collections", QuestionLevel.MidLevel,
            "What is the difference between First, FirstOrDefault, Single and SingleOrDefault?",
            "ما الفرق بين `First` و `FirstOrDefault` و `Single` و `SingleOrDefault`؟",
            "`First` returns the first match and throws if there is none. `Single` also throws if there is more than one match. The `OrDefault` variants return the default value instead of throwing on no match.",
            "`First` تُرجع أول عنصر مطابق وترمي exception إن لم يوجد.\n\n`Single` ترمي exception أيضًا إذا وُجد أكثر من عنصر مطابق.\n\nصيغ `OrDefault` تُرجع القيمة الافتراضية بدل الخطأ عند عدم وجود أي تطابق."),
        new("C#", "OOP & Design Patterns", QuestionLevel.Junior,
            "What is the Strategy pattern?",
            "ما هو Strategy Pattern؟",
            "It puts each algorithm behind a common interface so the caller can swap behaviour at runtime without `if` or `switch` chains.",
            "يضع كل algorithm خلف interface مشترك، فيمكن تبديل السلوك وقت التشغيل دون سلاسل من `if` أو `switch`."),
        new("ASP.NET Core", "Dependency Injection", QuestionLevel.Senior,
            "What is a captive dependency?",
            "ما المقصود بـ Captive Dependency؟",
            "A longer-lived service holding a shorter-lived one, for example a Singleton that takes a Scoped `DbContext`. The scoped instance then lives as long as the singleton. Scope validation reports it at startup in Development.",
            "هي أن يحتفظ service طويل العمر بآخر أقصر عمرًا، مثل Singleton يستقبل `DbContext` من نوع Scoped.\n\nعندها يعيش الـ instance طوال عمر الـ Singleton. ويكشف Scope Validation هذا الخطأ في بيئة Development."),
        new("ASP.NET Core", "Middleware & Pipeline", QuestionLevel.Junior,
            "What is the difference between Use, Run and Map?",
            "ما الفرق بين `Use` و `Run` و `Map` في الـ pipeline؟",
            "`Use` adds middleware that may call the next one, `Run` adds a terminal middleware, and `Map` branches the pipeline by request path.",
            "`Use` تضيف middleware يمكنه استدعاء التالي.\n\n`Run` تضيف middleware نهائيًا لا يمرر الطلب.\n\n`Map` تنشئ فرعًا في الـ pipeline حسب مسار الطلب."),
        new("ASP.NET Core", "Authentication & Authorization", QuestionLevel.MidLevel,
            "Why use refresh tokens with short-lived access tokens?",
            "لماذا نستخدم Refresh Token مع Access Token قصير العمر؟",
            "A short access token limits the damage if it leaks. The refresh token is stored server side, can be revoked and rotated, and obtains a new access token without asking the user to sign in again.",
            "قِصر عمر الـ access token يقلل الضرر عند تسريبه.\n\nأما الـ refresh token فيُحفظ على الخادم ويمكن إلغاؤه وتدويره، ويُصدر access token جديدًا دون إعادة تسجيل الدخول."),
        new("ASP.NET Core", "MVC & Controllers", QuestionLevel.Fresh,
            "What does the [ApiController] attribute do?",
            "ما وظيفة attribute باسم `[ApiController]`؟",
            "It enables automatic 400 responses for invalid model state, infers binding sources, and requires attribute routing.",
            "يُفعّل استجابة 400 تلقائية عند فشل الـ model validation، ويستنتج مصدر كل parameter، ويشترط استخدام attribute routing."),
        new("Entity Framework", "EF Core Basics", QuestionLevel.Junior,
            "When should you use AsNoTracking?",
            "متى تستخدم `AsNoTracking`؟",
            "For read-only queries. EF Core skips the change tracker, which saves memory and time.",
            "في استعلامات القراءة فقط. يتجاوز EF Core الـ change tracker فيوفر الذاكرة والوقت."),
        new("Entity Framework", "Query Performance", QuestionLevel.Senior,
            "What is Cartesian explosion and how does AsSplitQuery help?",
            "ما هو Cartesian Explosion وكيف يساعد `AsSplitQuery`؟",
            "Including several collections in one query multiplies the returned rows. `AsSplitQuery` loads each collection with its own SQL query, at the cost of more round trips.",
            "عند عمل `Include` لأكثر من collection في استعلام واحد تتضاعف الصفوف المُرجَعة.\n\n`AsSplitQuery` يحمّل كل collection باستعلام SQL مستقل، مقابل عدد رحلات أكبر إلى قاعدة البيانات."),
        new("Entity Framework", "Migrations & Schema", QuestionLevel.MidLevel,
            "How do you apply migrations safely in production?",
            "كيف تطبّق الـ migrations بأمان في بيئة Production؟",
            "Generate an idempotent SQL script, review it, back up the database, and run it as a deployment step rather than at application startup.",
            "أنشئ SQL script من النوع idempotent وراجعه، وخذ backup لقاعدة البيانات، ثم نفّذه كخطوة في الـ deployment وليس عند بدء تشغيل التطبيق."),
        new("SQL & Database", "Indexes & Optimization", QuestionLevel.MidLevel,
            "What is a composite index and why does column order matter?",
            "ما هو Composite Index ولماذا يهم ترتيب الأعمدة؟",
            "An index on several columns. It can be seeked only from its leading column onwards, so put the columns used in equality filters first.",
            "هو index على أكثر من عمود. لا يمكن الاستفادة منه في الـ seek إلا بدءًا من العمود الأول، لذلك ضع أعمدة شروط المساواة أولًا."),
        new("SQL & Database", "Transactions", QuestionLevel.Senior,
            "What is the difference between optimistic and pessimistic concurrency?",
            "ما الفرق بين Optimistic و Pessimistic Concurrency؟",
            "Optimistic concurrency assumes conflicts are rare and detects them on save, for example with a `rowversion` column. Pessimistic concurrency locks the data while it is being worked on.",
            "الـ optimistic يفترض أن التعارض نادر ويكتشفه عند الحفظ، مثلًا بعمود `rowversion`.\n\nالـ pessimistic يقفل البيانات أثناء العمل عليها."),
        new("SQL & Database", "T-SQL Queries", QuestionLevel.Fresh,
            "What is the difference between DELETE, TRUNCATE and DROP?",
            "ما الفرق بين `DELETE` و `TRUNCATE` و `DROP`؟",
            "`DELETE` removes selected rows and fires triggers, `TRUNCATE` removes all rows with minimal logging and resets identity, and `DROP` removes the table itself.",
            "`DELETE` يحذف صفوفًا محددة ويشغّل الـ triggers.\n\n`TRUNCATE` يحذف كل الصفوف بأقل logging ويعيد ضبط الـ identity.\n\n`DROP` يحذف الجدول نفسه."),
        new("JavaScript & Frontend", "JavaScript Fundamentals", QuestionLevel.Junior,
            "What is the difference between == and === in JavaScript?",
            "ما الفرق بين `==` و `===` في JavaScript؟",
            "`==` converts the operands to a common type before comparing; `===` compares type and value without conversion.",
            "`==` تحوّل الطرفين إلى نوع مشترك قبل المقارنة، بينما `===` تقارن النوع والقيمة دون تحويل."),
        new("JavaScript & Frontend", "React", QuestionLevel.MidLevel,
            "Why does React need a stable key in lists?",
            "لماذا يحتاج React إلى `key` ثابت في القوائم؟",
            "The key identifies each item between renders so React can keep its state and update only what changed. Array indexes break this when items move.",
            "يحدد الـ `key` هوية كل عنصر بين عمليات الـ render، فيحافظ React على الـ state ويحدّث ما تغيّر فقط.\n\nاستخدام index المصفوفة يكسر ذلك عند تغيّر ترتيب العناصر."),
        new("JavaScript & Frontend", "TypeScript", QuestionLevel.Senior,
            "What is the difference between unknown and any?",
            "ما الفرق بين `unknown` و `any` في TypeScript؟",
            "Both accept every value, but `unknown` must be narrowed before use, while `any` turns type checking off.",
            "كلاهما يقبل أي قيمة، لكن `unknown` يجب تضييق نوعه قبل الاستخدام، بينما `any` يعطّل فحص الأنواع."),
        new("System Design & Architecture", "Clean Architecture", QuestionLevel.MidLevel,
            "Where should validation live in Clean Architecture?",
            "أين يوضع الـ validation في Clean Architecture؟",
            "Input shape is validated in the Application layer, while business invariants are enforced by the Domain so no caller can bypass them.",
            "يُفحص شكل المدخلات في طبقة Application، أما قواعد العمل الثابتة فتفرضها طبقة Domain حتى لا يتجاوزها أي مستدعٍ."),
        new("System Design & Architecture", "Microservices", QuestionLevel.Senior,
            "What problem does the Outbox pattern solve?",
            "ما المشكلة التي يحلها Outbox Pattern؟",
            "It saves the state change and the message in one local transaction, then publishes the message separately, so an event is not lost when the broker is down.",
            "يحفظ تغيير الحالة والرسالة معًا في transaction محلية واحدة، ثم يرسل الرسالة لاحقًا، فلا يضيع الـ event عند تعطل الـ message broker."),
        new("System Design & Architecture", "CQRS & Event Sourcing", QuestionLevel.MidLevel,
            "What is a projection in event sourcing?",
            "ما هو Projection في Event Sourcing؟",
            "A read model built by replaying events. It can be discarded and rebuilt at any time.",
            "هو read model يُبنى بإعادة تشغيل الـ events، ويمكن حذفه وإعادة بنائه في أي وقت."),
    ];
}
