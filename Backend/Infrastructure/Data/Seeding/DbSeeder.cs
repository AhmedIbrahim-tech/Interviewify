using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data.Seeding.Seeders;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Data.Seeding;

public static class DbSeeder
{
    public const string AdminEmail = "admin@interviewify.local";
    private const string TestUserEmail = "user@interviewify.local";

    public static async Task SeedAsync(IHost app, CancellationToken cancellationToken = default)
    {
        using var scope = app.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var env = scope.ServiceProvider.GetRequiredService<IHostEnvironment>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var logger = scope.ServiceProvider.GetService<ILoggerFactory>()?.CreateLogger("Infrastructure.Data.Seeding.DbSeeder");

        if (context.Database.IsRelational() && config.GetValue("Database:ApplyMigrationsOnStartup", true))
            await context.Database.MigrateAsync(cancellationToken);

        // Sample accounts and question seeding execute in local Development only.
        if (env.IsDevelopment())
        {
            await SeedUsersAsync(context);
            await SeedCategoriesAsync(context);
            await SeedSubCategoriesAsync(context);
            await SeedQuestionsAsync(context);

            var examplesAdded = await QuestionExampleSeeder.SeedAsync(context, cancellationToken);
            if (examplesAdded > 0)
                logger?.LogInformation("Seeded {ExamplesAdded} question examples.", examplesAdded);

            await QuestionSeeder.SeedFromDirectoryAsync(context, logger: logger, cancellationToken: cancellationToken);
        }
    }

    private static async Task SeedUsersAsync(ApplicationDbContext context)
    {
        var hasAdmin = await context.Users.AnyAsync(u => u.Email == AdminEmail);
        if (hasAdmin) return;

        var hash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
        var admin = new User
        {
            FullName = "Ahmed Eprahim",
            Email = AdminEmail,
            PasswordHash = hash,
            Role = Role.Admin,
            Status = UserStatus.Active
        };
        context.Users.Add(admin);

        var testUserHash = BCrypt.Net.BCrypt.HashPassword("User@123");
        var testUser = new User
        {
            FullName = "Test User",
            Email = TestUserEmail,
            PasswordHash = testUserHash,
            Role = Role.User,
            Status = UserStatus.Active
        };
        context.Users.Add(testUser);

        await context.SaveChangesAsync();
    }

    private static async Task SeedCategoriesAsync(ApplicationDbContext context)
    {
        if (await context.Categories.AnyAsync()) return;

        var categories = new[]
        {
            new Category { Name = "C#", IsActive = true },
            new Category { Name = "ASP.NET Core", IsActive = true },
            new Category { Name = "Entity Framework", IsActive = true },
            new Category { Name = "SQL & Database", IsActive = true },
            new Category { Name = "JavaScript & Frontend", IsActive = true },
            new Category { Name = "System Design & Architecture", IsActive = true }
        };
        context.Categories.AddRange(categories);
        await context.SaveChangesAsync();
    }

    private static async Task SeedSubCategoriesAsync(ApplicationDbContext context)
    {
        if (await context.SubCategories.AnyAsync()) return;

        var categories = await context.Categories.ToListAsync();
        var categoryByName = categories.ToDictionary(c => c.Name, c => c.Id);

        var subCategories = new List<SubCategory>();

        if (categoryByName.TryGetValue("C#", out var csharpId))
        {
            subCategories.AddRange(new[]
            {
                new SubCategory { Name = "Language Basics", CategoryId = csharpId },
                new SubCategory { Name = "OOP & Design Patterns", CategoryId = csharpId },
                new SubCategory { Name = "LINQ & Collections", CategoryId = csharpId },
                new SubCategory { Name = "Async/Await & Threading", CategoryId = csharpId }
            });
        }

        if (categoryByName.TryGetValue("ASP.NET Core", out var aspNetId))
        {
            subCategories.AddRange(new[]
            {
                new SubCategory { Name = "MVC & Controllers", CategoryId = aspNetId },
                new SubCategory { Name = "Middleware & Pipeline", CategoryId = aspNetId },
                new SubCategory { Name = "Dependency Injection", CategoryId = aspNetId },
                new SubCategory { Name = "Authentication & Authorization", CategoryId = aspNetId }
            });
        }

        if (categoryByName.TryGetValue("Entity Framework", out var efId))
        {
            subCategories.AddRange(new[]
            {
                new SubCategory { Name = "EF Core Basics", CategoryId = efId },
                new SubCategory { Name = "Migrations & Schema", CategoryId = efId },
                new SubCategory { Name = "Query Performance", CategoryId = efId }
            });
        }

        if (categoryByName.TryGetValue("SQL & Database", out var sqlId))
        {
            subCategories.AddRange(new[]
            {
                new SubCategory { Name = "T-SQL Queries", CategoryId = sqlId },
                new SubCategory { Name = "Indexes & Optimization", CategoryId = sqlId },
                new SubCategory { Name = "Transactions", CategoryId = sqlId }
            });
        }

        if (categoryByName.TryGetValue("JavaScript & Frontend", out var jsId))
        {
            subCategories.AddRange(new[]
            {
                new SubCategory { Name = "JavaScript Fundamentals", CategoryId = jsId },
                new SubCategory { Name = "React", CategoryId = jsId },
                new SubCategory { Name = "TypeScript", CategoryId = jsId }
            });
        }

        if (categoryByName.TryGetValue("System Design & Architecture", out var archId))
        {
            subCategories.AddRange(new[]
            {
                new SubCategory { Name = "Clean Architecture", CategoryId = archId },
                new SubCategory { Name = "Microservices", CategoryId = archId },
                new SubCategory { Name = "CQRS & Event Sourcing", CategoryId = archId }
            });
        }

        context.SubCategories.AddRange(subCategories);
        await context.SaveChangesAsync();
    }

    private static async Task SeedQuestionsAsync(ApplicationDbContext context)
    {
        if (await context.Questions.AnyAsync()) return;

        var subCategories = await context.SubCategories.Include(s => s.Category).ToListAsync();
        var subByNameAndCategory = subCategories
            .GroupBy(s => s.Category?.Name ?? "")
            .ToDictionary(g => g.Key, g => g.ToDictionary(s => s.Name, s => s));

        var questions = new List<Question>();
        var now = DateTime.UtcNow;

        SeedQuestion(questions, subByNameAndCategory, "C#", "Language Basics",
            "What is the difference between value types and reference types in C#?",
            "Value types (struct, enum, primitives) are stored on the stack and hold the data directly. Reference types (class, interface, delegate) are stored on the heap and variables hold a reference. Value types are copied by value; reference types copy the reference.",
            "ما الفرق بين Value Types وReference Types في C#؟", answerAr: "الـ Value Types (مثل `struct` و`enum` والأنواع الأولية) تُخزَّن في الـ stack وتحمل البيانات مباشرة. أما الـ Reference Types (مثل `class` و`interface` و`delegate`) فتُخزَّن في الـ heap وتحمل المتغيرات مرجعًا إليها. عند النسخ، تُنسخ قيمة الـ Value Type نفسها، بينما يُنسخ المرجع فقط في الـ Reference Type.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "Language Basics",
            "Explain the difference between var, object, and dynamic.",
            "var is compile-time type inference. object is the base type that can hold any reference type via boxing. dynamic defers type resolution to runtime and allows late binding.",
            "اشرح الفرق بين var وobject وdynamic.", answerAr: "`var` هو Type Inference وقت الـ compile time. `object` هو النوع الأساسي الذي يمكنه حمل أي نوع، مع الـ boxing لأنواع القيمة. `dynamic` يؤجل تحديد النوع إلى الـ runtime ويسمح بالـ late binding.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "OOP & Design Patterns",
            "What are the SOLID principles?",
            "Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion. They guide design for maintainable and testable code.",
            "ما هي SOLID Principles؟", answerAr: "Single Responsibility، وOpen/Closed، وLiskov Substitution، وInterface Segregation، وDependency Inversion. وهي توجّه التصميم نحو كود سهل الصيانة وقابل للاختبار.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "Async/Await & Threading",
            "What is the difference between Task.Run and async/await?",
            "Task.Run offloads work to a thread-pool thread. async/await is for I/O-bound work and releases the thread while waiting. Use async/await for I/O; Task.Run only when you need to offload CPU-bound work.",
            "ما الفرق بين Task.Run وasync/await؟", answerAr: "`Task.Run` ينقل العمل إلى thread من الـ thread pool. أما `async/await` فمخصص للعمليات الـ I/O-bound ويحرر الـ thread أثناء الانتظار. استخدم `async/await` مع عمليات الـ I/O، و`Task.Run` فقط عندما تحتاج إلى نقل عمل CPU-bound.");
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Middleware & Pipeline",
            "What is the request pipeline and how does middleware work?",
            "The pipeline is a sequence of middleware components. Each can handle the request, call the next middleware, or short-circuit. Order matters; they run in the order they are registered.",
            "ما هو الـ Request Pipeline وكيف يعمل الـ Middleware؟", answerAr: "الـ pipeline سلسلة من مكونات الـ middleware. كل مكوّن يمكنه معالجة الطلب، أو استدعاء الـ middleware التالي، أو إنهاء السلسلة (short-circuit). الترتيب مهم، لأنها تعمل بالترتيب الذي سُجّلت به.");
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Dependency Injection",
            "Describe the built-in DI service lifetimes in ASP.NET Core.",
            "Transient: new instance per request. Scoped: one per scope (e.g. per HTTP request). Singleton: single instance for the app lifetime.",
            "اشرح Service Lifetimes في الـ DI المدمج في ASP.NET Core.", answerAr: "`Transient`: نسخة جديدة لكل طلب (request). `Scoped`: نسخة واحدة لكل scope (مثلًا لكل طلب HTTP). `Singleton`: نسخة واحدة طوال عمر التطبيق.");
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "EF Core Basics",
            "What is the difference between IQueryable and IEnumerable in EF Core?",
            "IQueryable builds expressions that are translated to SQL and executed on the server. IEnumerable runs in memory. Use IQueryable for database queries to avoid loading entire tables.",
            "ما الفرق بين IQueryable وIEnumerable في EF Core؟", answerAr: "`IQueryable` يبني تعبيرات تُترجم إلى SQL وتُنفَّذ على الخادم. `IEnumerable` يعمل في الذاكرة. استخدم `IQueryable` في استعلامات قاعدة البيانات لتجنب تحميل الجداول كاملة.");
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "T-SQL Queries",
            "What is the difference between INNER JOIN and LEFT JOIN?",
            "INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table and matching rows from the right; non-matches get NULL on the right.",
            "ما الفرق بين INNER JOIN وLEFT JOIN؟", answerAr: "`INNER JOIN` يُرجع فقط الصفوف المتطابقة من الجدولين. `LEFT JOIN` يُرجع كل صفوف الجدول الأيسر مع الصفوف المطابقة من الأيمن، والصفوف التي لا مطابق لها تظهر أعمدتها اليمنى بالقيمة `NULL`.");
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "JavaScript Fundamentals",
            "Explain the event loop and how async code runs in JavaScript.",
            "The event loop processes the call stack, then the microtask queue (e.g. Promises), then the macrotask queue (e.g. setTimeout). This allows non-blocking I/O and concurrent execution.",
            "اشرح الـ Event Loop وكيف يعمل الـ async code في JavaScript.", answerAr: "يعالج الـ event loop الـ call stack، ثم طابور الـ microtasks (مثل الـ Promises)، ثم طابور الـ macrotasks (مثل `setTimeout`). وهذا يسمح بعمليات I/O غير حاجبة (non-blocking) وبالـ concurrency.");
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "Clean Architecture",
            "What are the main layers in Clean Architecture?",
            "Domain (entities, no dependencies), Application (use cases, interfaces), Infrastructure (implementations, DB, external APIs), and Presentation (UI or API). Dependencies point inward toward the domain.",
            "ما هي الـ Layers الرئيسية في Clean Architecture؟", answerAr: "Domain (الكيانات، بلا أي تبعيات)، وApplication (حالات الاستخدام والواجهات)، وInfrastructure (التنفيذ الفعلي وقاعدة البيانات والـ APIs الخارجية)، وPresentation (واجهة المستخدم أو الـ API). تتجه التبعيات إلى الداخل نحو الـ Domain.");

        // C# – Language Basics (more)
        SeedQuestion(questions, subByNameAndCategory, "C#", "Language Basics",
            "What is boxing and unboxing?",
            "Boxing is converting a value type to a reference type (object); the value is copied to the heap. Unboxing is the reverse; the value is copied back to the stack. Both have performance cost.",
            "ما هو الـ Boxing والـ Unboxing؟", answerAr: "الـ boxing هو تحويل Value Type إلى Reference Type (`object`)، وتُنسخ القيمة إلى الـ heap. الـ unboxing هو العكس، وتُنسخ القيمة مرة أخرى إلى الـ stack. ولكليهما تكلفة على الأداء.", level: QuestionLevel.Fresh);
        SeedQuestion(questions, subByNameAndCategory, "C#", "Language Basics",
            "Explain nullable value types (e.g. int?).",
            "Nullable<T> wraps a value type to allow null. int? is shorthand for Nullable<int>. Use .HasValue and .Value, or null-coalescing (??) to handle nulls.",
            "اشرح Nullable Value Types (مثل int?).", answerAr: "`Nullable<T>` يغلّف Value Type ليسمح بالقيمة `null`. و`int?` اختصار لـ `Nullable<int>`. استخدم `.HasValue` و`.Value`، أو معامل `??` للتعامل مع قيم `null`.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "Language Basics",
            "What are string interpolation and verbatim strings?",
            "Interpolation: $\"Hello {name}\" embeds expressions. Verbatim: @\"C:\\path\" treats backslashes literally and allows multiline without escape sequences.",
            "ما هما String Interpolation وVerbatim Strings؟", answerAr: "الـ interpolation: الصيغة `$\"Hello {name}\"` تدمج التعبيرات داخل النص. الـ verbatim: الصيغة `@\"C:\\path\"` تعامل الشرطة المائلة العكسية حرفيًا وتسمح بنص متعدد الأسطر دون escape sequences.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "Language Basics",
            "What is the difference between == and Equals()?",
            "== is operator overloadable; for reference types it compares references by default. Equals() is overridable for value equality. Use Equals() for semantic equality; override GetHashCode() when you override Equals().",
            "ما الفرق بين == وEquals()؟", answerAr: "يمكن عمل overload للمعامل `==`، وهو يقارن المراجع افتراضيًا في الـ Reference Types. أما `Equals()` فيمكن عمل override له لتحقيق المساواة بالقيمة. استخدم `Equals()` للمساواة الدلالية، وأعد تعريف `GetHashCode()` عندما تعيد تعريف `Equals()`.", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "C#", "Language Basics",
            "What are pattern matching and switch expressions (C# 8+)?",
            "Pattern matching lets you match on type, property, or condition. Switch expressions return a value (e.g. x switch { 1 => \"one\", _ => \"other\" }) and are more concise than switch statements.",
            "ما هما Pattern Matching وSwitch Expressions في C# 8+؟", answerAr: "الـ pattern matching يتيح المطابقة حسب النوع أو الخاصية أو الشرط. والـ switch expressions تُرجع قيمة، مثل `x switch { 1 => \"one\", _ => \"other\" }`، وهي أكثر إيجازًا من جمل `switch`.", level: QuestionLevel.MidLevel);

        // C# – OOP & Design Patterns (more)
        SeedQuestion(questions, subByNameAndCategory, "C#", "OOP & Design Patterns",
            "Explain encapsulation, inheritance, and polymorphism in C#.",
            "Encapsulation: hide internals with private/protected. Inheritance: derive from a base class. Polymorphism: override methods so the runtime type determines which implementation runs.",
            "اشرح Encapsulation وInheritance وPolymorphism في C#.", answerAr: "Encapsulation: إخفاء التفاصيل الداخلية باستخدام `private` أو `protected`. Inheritance: الاشتقاق من كلاس أساسي. Polymorphism: عمل override للدوال بحيث يحدد النوع وقت التشغيل أي تنفيذ يعمل.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "OOP & Design Patterns",
            "What is the difference between abstract class and interface?",
            "Abstract class can have implementation, constructors, and state; single inheritance. Interface is a contract only (until default interface members); multiple inheritance. Prefer interface for flexibility.",
            "ما الفرق بين Abstract Class وInterface؟", answerAr: "الـ abstract class يمكن أن يحتوي على تنفيذ وconstructors وحالة (state)، والوراثة منه أحادية. الـ interface عقد فقط (قبل ظهور default interface members)، ويمكن تنفيذ عدة واجهات. فضّل الـ interface للمرونة.", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "C#", "OOP & Design Patterns",
            "Describe the Repository and Unit of Work patterns.",
            "Repository abstracts data access behind a collection-like API. Unit of Work groups multiple operations into one transaction and one SaveChanges, keeping consistency.",
            "اشرح Repository Pattern وUnit of Work Pattern.", answerAr: "الـ Repository يجرّد الوصول إلى البيانات خلف API شبيه بالمجموعات. والـ Unit of Work يجمع عدة عمليات في معاملة واحدة و`SaveChanges` واحدة حفاظًا على الاتساق.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "C#", "OOP & Design Patterns",
            "What is the Factory pattern and when would you use it?",
            "Factory (or Factory Method) delegates object creation to a dedicated method or type. Use when construction is complex, or you need to return different implementations based on context.",
            "ما هو Factory Pattern ومتى تستخدمه؟", answerAr: "الـ Factory (أو Factory Method) يفوّض إنشاء الكائنات إلى دالة أو نوع مخصص. استخدمه عندما يكون الإنشاء معقدًا، أو عندما تحتاج إلى إرجاع تنفيذات مختلفة حسب السياق.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "C#", "OOP & Design Patterns",
            "Explain dependency injection and constructor injection.",
            "DI provides dependencies from the outside instead of creating them inside the class. Constructor injection passes dependencies via the constructor; the container resolves and injects them. This improves testability and loose coupling.",
            "اشرح Dependency Injection وConstructor Injection.", answerAr: "الـ DI يوفر التبعيات من خارج الكلاس بدلًا من إنشائها داخله. الـ constructor injection يمرر التبعيات عبر الـ constructor، وتتولى الحاوية (container) إنشاءها وحقنها. وهذا يحسّن قابلية الاختبار ويقلل الترابط (loose coupling).", level: QuestionLevel.Senior);

        // C# – LINQ & Collections
        SeedQuestion(questions, subByNameAndCategory, "C#", "LINQ & Collections",
            "What is LINQ and what are deferred execution and immediate execution?",
            "LINQ is a set of query operators (Where, Select, etc.). Deferred execution: the query runs when you enumerate (e.g. foreach or .ToList()). Immediate: runs when called (e.g. Count(), ToList()).",
            "ما هو LINQ؟ وما الفرق بين Deferred Execution وImmediate Execution؟", answerAr: "LINQ مجموعة من معاملات الاستعلام (`Where` و`Select` وغيرها). التنفيذ المؤجل: يعمل الاستعلام عند المرور على نتائجه (مثلًا بـ `foreach` أو `.ToList()`). التنفيذ الفوري: يعمل لحظة استدعائه (مثل `Count()` و`ToList()`).", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "C#", "LINQ & Collections",
            "Explain the difference between IEnumerable and ICollection and IList.",
            "IEnumerable: read-only forward iteration. ICollection: add Count, Add/Remove (mutable). IList: indexer, Insert, RemoveAt. Choose by whether you need indexing and mutation.",
            "اشرح الفرق بين IEnumerable وICollection وIList.", answerAr: "`IEnumerable`: مرور للأمام فقط وللقراءة. `ICollection`: يضيف `Count` و`Add` و`Remove` (قابل للتعديل). `IList`: يضيف الوصول بالفهرس و`Insert` و`RemoveAt`. اختر حسب حاجتك إلى الفهرسة والتعديل.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "LINQ & Collections",
            "When would you use Dictionary vs List?",
            "Dictionary: O(1) lookup by key when you need key-value pairs. List: ordered, index-based access, good for sequences. Use Dictionary for lookups by ID or key; List for ordered collections.",
            "متى تستخدم Dictionary ومتى تستخدم List؟", answerAr: "`Dictionary`: بحث بالمفتاح بتعقيد `O(1)` عندما تحتاج إلى أزواج مفتاح وقيمة. `List`: مرتبة ويُوصل إليها بالفهرس، ومناسبة للتسلسلات. استخدم `Dictionary` للبحث بالمعرّف أو المفتاح، و`List` للمجموعات المرتبة.");
        SeedQuestion(questions, subByNameAndCategory, "C#", "LINQ & Collections",
            "What is the difference between Select and SelectMany?",
            "Select projects one element to one result. SelectMany projects one element to a collection and flattens the result (e.g. list of orders to list of order items).",
            "ما الفرق بين Select وSelectMany؟", answerAr: "`Select` يحوّل كل عنصر إلى نتيجة واحدة. `SelectMany` يحوّل كل عنصر إلى مجموعة ثم يدمج النتائج في تسلسل واحد (flatten)، مثل تحويل قائمة الطلبات إلى قائمة عناصر الطلبات.", level: QuestionLevel.MidLevel);

        // C# – Async/Await & Threading (more)
        SeedQuestion(questions, subByNameAndCategory, "C#", "Async/Await & Threading",
            "What is ConfigureAwait(false) and when should you use it?",
            "ConfigureAwait(false) avoids capturing the SynchronizationContext when resuming after await. Use in library code to avoid deadlocks and improve performance when you don't need to marshal back to the original context.",
            "ما هو ConfigureAwait(false) ومتى تستخدمه؟", answerAr: "`ConfigureAwait(false)` يتجنب التقاط الـ `SynchronizationContext` عند استئناف التنفيذ بعد `await`. استخدمه في كود المكتبات لتجنب الـ deadlocks وتحسين الأداء عندما لا تحتاج إلى العودة إلى السياق الأصلي.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "C#", "Async/Await & Threading",
            "Explain lock, Monitor, and SemaphoreSlim.",
            "lock is syntactic sugar for Monitor.Enter/Exit; one thread at a time. SemaphoreSlim allows N concurrent threads. Use lock for simple mutual exclusion; SemaphoreSlim for limiting concurrency.",
            "اشرح lock وMonitor وSemaphoreSlim.", answerAr: "`lock` صيغة مختصرة (syntactic sugar) لـ `Monitor.Enter/Exit`، وتسمح بـ thread واحد في كل مرة. `SemaphoreSlim` يسمح بعدد N من الـ threads في الوقت نفسه. استخدم `lock` للـ mutual exclusion البسيط، و`SemaphoreSlim` لتحديد الـ concurrency.", level: QuestionLevel.Senior);
        SeedQuestion(questions, subByNameAndCategory, "C#", "Async/Await & Threading",
            "What is a deadlock and how can you avoid it?",
            "Deadlock: two or more threads wait for each other's locks. Avoid by locking in a consistent order, using timeouts, or avoiding nested locks. Prefer async over blocking locks where possible.",
            "ما هو الـ Deadlock وكيف تتجنبه؟", answerAr: "الـ deadlock: أن ينتظر اثنان من الـ threads أو أكثر الـ locks التي يحملها الآخر. تجنبه بأخذ الـ locks بترتيب ثابت، أو باستخدام مهلات زمنية (timeouts)، أو بتجنب الـ nested locks. وفضّل `async` على الـ blocking locks كلما أمكن.", level: QuestionLevel.Senior);

        // ASP.NET Core – MVC & Controllers
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "MVC & Controllers",
            "What is the difference between ActionResult and IActionResult?",
            "IActionResult is the interface; ActionResult is a concrete implementation. Controllers typically return IActionResult to allow returning different result types (Ok, NotFound, View, etc.).",
            "ما الفرق بين ActionResult وIActionResult؟", answerAr: "`IActionResult` هي الواجهة، و`ActionResult` تنفيذ فعلي لها. تُرجع الـ controllers عادةً `IActionResult` لتسمح بإرجاع أنواع نتائج مختلفة (`Ok` و`NotFound` و`View` وغيرها).");
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "MVC & Controllers",
            "Explain model binding and validation in ASP.NET Core.",
            "Model binding maps request data (route, query, body) to action parameters. Validation uses DataAnnotations or FluentValidation; ModelState.IsValid is checked before processing. Invalid requests return 400 with errors.",
            "اشرح Model Binding وValidation في ASP.NET Core.", answerAr: "الـ model binding يربط بيانات الطلب (route وquery وbody) بمعاملات الـ action. والتحقق يتم بـ DataAnnotations أو FluentValidation، ويُفحص `ModelState.IsValid` قبل المعالجة. الطلبات غير الصالحة تُرجع `400` مع الأخطاء.", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "MVC & Controllers",
            "What are API versioning strategies?",
            "URL path (e.g. /api/v1/), query string (?version=1), or header (Api-Version). Use consistent strategy; URL path is common for REST. ASP.NET Core has optional versioning middleware.",
            "ما هي استراتيجيات API Versioning؟", answerAr: "في مسار الـ URL (مثل `/api/v1/`)، أو في الـ query string (مثل `?version=1`)، أو في header (مثل `Api-Version`). استخدم استراتيجية ثابتة، ومسار الـ URL هو الشائع في REST. وتتوفر في ASP.NET Core أداة middleware اختيارية لإدارة الإصدارات.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "MVC & Controllers",
            "How do you implement global exception handling in ASP.NET Core?",
            "Use middleware (e.g. custom exception handler) or IExceptionFilter. Prefer middleware that catches exceptions, logs, and returns a consistent error response. Use IExceptionHandler in .NET 8+.",
            "كيف تنفذ Global Exception Handling في ASP.NET Core؟", answerAr: "استخدم middleware (مثل معالج استثناءات مخصص) أو `IExceptionFilter`. فضّل الـ middleware الذي يلتقط الاستثناءات ويسجلها ويُرجع استجابة خطأ موحدة. واستخدم `IExceptionHandler` في .NET 8 وما بعده.", level: QuestionLevel.Senior);

        // ASP.NET Core – Middleware & Pipeline (more)
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Middleware & Pipeline",
            "What is the order of middleware that you should typically use?",
            "Exception handling first, then HTTPS redirect, static files, routing, CORS, authentication, authorization, then custom middleware, then endpoints. Order affects behavior (e.g. auth before endpoints).",
            "ما الترتيب المعتاد للـ Middleware؟", answerAr: "معالجة الاستثناءات أولًا، ثم إعادة التوجيه إلى HTTPS، ثم الملفات الثابتة، ثم routing، ثم CORS، ثم authentication، ثم authorization، ثم الـ middleware المخصص، ثم الـ endpoints. الترتيب يؤثر على السلوك (مثلًا يجب أن تسبق المصادقة الـ endpoints).");
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Middleware & Pipeline",
            "How would you create custom middleware?",
            "Implement a class with InvokeAsync(HttpContext, RequestDelegate) or use app.Use(async (context, next) => { ... await next(); }). Register with app.UseMiddleware<T>() or app.Use().",
            "كيف تنشئ Custom Middleware؟", answerAr: "اكتب كلاس يحتوي على `InvokeAsync(HttpContext, RequestDelegate)`، أو استخدم `app.Use(async (context, next) => { ... await next(); })`. ثم سجّله بـ `app.UseMiddleware<T>()` أو `app.Use()`.", level: QuestionLevel.MidLevel);

        // ASP.NET Core – Dependency Injection (more)
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Dependency Injection",
            "When would you use Transient vs Scoped vs Singleton?",
            "Transient: stateless, cheap services. Scoped: per-request state (e.g. DbContext). Singleton: shared state, caches, app-wide config. Never inject Scoped into Singleton (captured dependency).",
            "متى تستخدم Transient ومتى Scoped ومتى Singleton؟", answerAr: "`Transient`: للخدمات الخفيفة التي لا تحتفظ بحالة. `Scoped`: للحالة الخاصة بكل طلب (مثل `DbContext`). `Singleton`: للحالة المشتركة والـ caches وإعدادات التطبيق العامة. لا تحقن خدمة `Scoped` داخل `Singleton` أبدًا (captured dependency).", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Dependency Injection",
            "What is the difference between AddDbContext and AddDbContextPool?",
            "AddDbContext creates a new DbContext per scope. AddDbContextPool reuses context instances from a pool, reducing allocation. Use pool for high-throughput scenarios; be aware of state that must not leak between requests.",
            "ما الفرق بين AddDbContext وAddDbContextPool؟", answerAr: "`AddDbContext` ينشئ `DbContext` جديدًا لكل scope. `AddDbContextPool` يعيد استخدام نسخ من pool، فيقلل عمليات حجز الذاكرة. استخدم الـ pool في السيناريوهات عالية الحمل، وانتبه لأي حالة يجب ألا تتسرب بين الطلبات.", level: QuestionLevel.Senior);

        // ASP.NET Core – Authentication & Authorization
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Authentication & Authorization",
            "What is the difference between authentication and authorization?",
            "Authentication: who you are (identity). Authorization: what you are allowed to do (permissions). Middleware order: UseAuthentication then UseAuthorization; both required for [Authorize].",
            "ما الفرق بين Authentication وAuthorization؟", answerAr: "Authentication: من أنت (الهوية). Authorization: ما الذي يُسمح لك بفعله (الأذونات). ترتيب الـ middleware: `UseAuthentication` ثم `UseAuthorization`، وكلاهما مطلوب ليعمل `[Authorize]`.", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Authentication & Authorization",
            "Explain JWT bearer authentication flow.",
            "Client sends credentials; server validates and returns a JWT. Client sends the token in the Authorization header. Server validates signature and claims. Use AddJwtBearer() and [Authorize] for protected endpoints.",
            "اشرح JWT Bearer Authentication Flow.", answerAr: "يرسل العميل بيانات الدخول، فيتحقق الخادم منها ويُرجع JWT. يرسل العميل الـ token في ترويسة `Authorization`. يتحقق الخادم من التوقيع والـ claims. استخدم `AddJwtBearer()` و`[Authorize]` لحماية الـ endpoints.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "ASP.NET Core", "Authentication & Authorization",
            "What are policy-based authorization and requirement handlers?",
            "Policies define rules (e.g. MustHaveRole). Requirements represent a check; handlers implement IAuthorizationHandler to evaluate them. Register policies in AddAuthorization; apply with [Authorize(Policy = \"Name\")].",
            "ما هي Policy-based Authorization وRequirement Handlers؟", answerAr: "الـ policies تحدد القواعد (مثل `MustHaveRole`). الـ requirement يمثل شرطًا يُفحص، والـ handlers تنفذ `IAuthorizationHandler` لتقييمه. سجّل الـ policies في `AddAuthorization`، وطبّقها بـ `[Authorize(Policy = \"Name\")]`.", level: QuestionLevel.Senior);

        // Entity Framework – EF Core Basics (more)
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "EF Core Basics",
            "What is change tracking and when is it used?",
            "Change tracking keeps track of loaded entities and their modifications. SaveChanges persists those changes. Use AsNoTracking() for read-only queries to improve performance and avoid unintended updates.",
            "ما هو Change Tracking ومتى يُستخدم؟", answerAr: "الـ change tracking يتتبع الكيانات المحمَّلة وتعديلاتها، و`SaveChanges` يحفظ تلك التغييرات. استخدم `AsNoTracking()` في استعلامات القراءة فقط لتحسين الأداء وتجنب التحديثات غير المقصودة.");
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "EF Core Basics",
            "Explain eager loading, explicit loading, and lazy loading.",
            "Eager: Include() loads related data in the same query. Explicit: context.Entry(entity).Collection(x => x.Items).Load() loads when you request. Lazy: load on first access (requires proxy or lazy-loading setup). Prefer explicit Include for predictable queries.",
            "اشرح Eager Loading وExplicit Loading وLazy Loading.", answerAr: "الـ eager: `Include()` يحمّل البيانات المرتبطة في الاستعلام نفسه. الـ explicit: `context.Entry(entity).Collection(x => x.Items).Load()` يحمّل عندما تطلب ذلك. الـ lazy: يحمّل عند أول وصول (يتطلب proxies أو إعداد lazy loading). فضّل `Include` الصريح للحصول على استعلامات متوقعة.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "EF Core Basics",
            "What is the N+1 query problem and how do you fix it?",
            "N+1: one query for the list plus one query per item for a navigation property. Fix with Include() for collections or a single projected query that loads the needed data.",
            "ما هي مشكلة N+1 Query وكيف تحلها؟", answerAr: "مشكلة N+1: استعلام واحد لجلب القائمة، ثم استعلام إضافي لكل عنصر لجلب navigation property. الحل باستخدام `Include()` للمجموعات، أو باستعلام واحد بـ projection يحمّل البيانات المطلوبة.", level: QuestionLevel.MidLevel);

        // Entity Framework – Migrations & Schema
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "Migrations & Schema",
            "What are EF Core migrations and how do you add one?",
            "Migrations are versioned schema changes. Add: dotnet ef migrations add <Name>. Apply: dotnet ef database update. Migrations generate Up/Down methods; review before applying.",
            "ما هي EF Core Migrations وكيف تضيف واحدة؟", answerAr: "الـ migrations تغييرات على مخطط قاعدة البيانات بإصدارات متتابعة. للإضافة: `dotnet ef migrations add <Name>`. للتطبيق: `dotnet ef database update`. تولّد الـ migrations دالتي `Up` و`Down`، فراجعها قبل التطبيق.");
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "Migrations & Schema",
            "How do you handle sensitive data in migrations (e.g. connection strings)?",
            "Avoid committing connection strings. Use configuration (appsettings, env vars, User Secrets). Migrations run at design time using the project's configuration; ensure dev connection is safe.",
            "كيف تتعامل مع البيانات الحساسة (مثل Connection Strings) في الـ Migrations؟", answerAr: "تجنب رفع الـ connection strings إلى المستودع. استخدم الإعدادات (appsettings أو متغيرات البيئة أو User Secrets). تعمل الـ migrations وقت التصميم (design time) بإعدادات المشروع، فتأكد من أن اتصال بيئة التطوير آمن.", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "Migrations & Schema",
            "What is a shadow property and when would you use it?",
            "A property that has no CLR property on the entity but is mapped in the model. Use for audit fields (CreatedAt, UpdatedBy) or other columns you don't want on the entity type.",
            "ما هي Shadow Property ومتى تستخدمها؟", answerAr: "خاصية ليس لها CLR property في الكيان لكنها معرّفة في الـ model. استخدمها لحقول التدقيق (مثل `CreatedAt` و`UpdatedBy`) أو لأعمدة أخرى لا تريدها في نوع الكيان.", level: QuestionLevel.Senior);

        // Entity Framework – Query Performance
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "Query Performance",
            "How do you log or inspect the SQL generated by EF Core?",
            "Use LogTo() or EnableSensitiveDataLogging in development. Alternatively, use a logging provider and set LogLevel for Microsoft.EntityFrameworkCore.Database.Command to Information.",
            "كيف تسجّل أو تفحص الـ SQL الذي يولّده EF Core؟", answerAr: "استخدم `LogTo()` أو `EnableSensitiveDataLogging` في بيئة التطوير. أو استخدم logging provider واضبط `LogLevel` للفئة `Microsoft.EntityFrameworkCore.Database.Command` على `Information`.");
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "Query Performance",
            "What are compiled queries and when are they useful?",
            "CompiledQuery.Compile() compiles a query once and reuses the plan. Useful for hot-path queries that run often with the same shape; reduces planning overhead.",
            "ما هي Compiled Queries ومتى تكون مفيدة؟", answerAr: "`CompiledQuery.Compile()` يترجم الاستعلام مرة واحدة ويعيد استخدام الخطة. مفيدة في المسارات الكثيفة التي تتكرر فيها استعلامات بالشكل نفسه، لأنها تقلل تكلفة التخطيط.", level: QuestionLevel.Senior);
        SeedQuestion(questions, subByNameAndCategory, "Entity Framework", "Query Performance",
            "How would you optimize a slow EF Core query?",
            "Use AsNoTracking() for read-only; project only needed columns; add Include only when needed; add DB indexes; avoid client evaluation (check logs); consider raw SQL or stored procs for complex queries.",
            "كيف تحسّن أداء EF Core Query بطيء؟", answerAr: "استخدم `AsNoTracking()` للقراءة فقط، واجلب الأعمدة المطلوبة فقط (projection)، وأضف `Include` عند الحاجة فقط، وأضف indexes في قاعدة البيانات، وتجنب client evaluation (راجع السجلات)، وفكّر في raw SQL أو stored procedures للاستعلامات المعقدة.", level: QuestionLevel.Senior);

        // SQL & Database – T-SQL (more)
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "T-SQL Queries",
            "What is the difference between WHERE and HAVING?",
            "WHERE filters rows before grouping; HAVING filters after GROUP BY. Use HAVING for conditions on aggregates (e.g. HAVING COUNT(*) > 1).",
            "ما الفرق بين WHERE وHAVING؟", answerAr: "`WHERE` يرشّح الصفوف قبل التجميع، و`HAVING` يرشّح بعد `GROUP BY`. استخدم `HAVING` للشروط على الدوال التجميعية (مثل `HAVING COUNT(*) > 1`).");
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "T-SQL Queries",
            "Explain CTEs (Common Table Expressions) and when to use them.",
            "CTE: WITH cte AS (SELECT ...) SELECT * FROM cte. Improves readability for complex queries and allows recursion. Use for multi-step logic or recursive hierarchies.",
            "اشرح Common Table Expressions (CTEs) ومتى تستخدمها.", answerAr: "صيغة الـ CTE: `WITH cte AS (SELECT ...) SELECT * FROM cte`. تحسّن قابلية قراءة الاستعلامات المعقدة وتسمح بالـ recursion. استخدمها للمنطق متعدد الخطوات أو للتسلسلات الهرمية التكرارية.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "T-SQL Queries",
            "What are window functions? Give examples.",
            "Window functions compute over a partition without collapsing rows. Examples: ROW_NUMBER(), RANK(), SUM() OVER (PARTITION BY ... ORDER BY ...), LAG/LEAD. Use for rankings, running totals, and row-to-row comparison.",
            "ما هي Window Functions؟ اذكر أمثلة.", answerAr: "الـ window functions تحسب على partition دون دمج الصفوف. أمثلة: `ROW_NUMBER()` و`RANK()` و`SUM() OVER (PARTITION BY ... ORDER BY ...)` و`LAG/LEAD`. استخدمها للترتيب والمجاميع التراكمية والمقارنة بين الصفوف.", level: QuestionLevel.MidLevel);

        // SQL & Database – Indexes & Optimization
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "Indexes & Optimization",
            "What is a clustered vs non-clustered index?",
            "Clustered: one per table; determines physical row order. Non-clustered: separate structure with pointer to the row. Choose clustered key carefully (often PK); add non-clustered for filter/sort columns.",
            "ما الفرق بين Clustered Index وNon-clustered Index؟", answerAr: "الـ clustered: واحد فقط لكل جدول، ويحدد الترتيب الفعلي للصفوف. الـ non-clustered: بنية منفصلة تحتوي على مؤشر إلى الصف. اختر مفتاح الـ clustered بعناية (غالبًا الـ PK)، وأضف non-clustered لأعمدة الترشيح والترتيب.");
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "Indexes & Optimization",
            "When would an index not help or even hurt performance?",
            "Small tables (scan is cheap); very high write volume (index maintenance cost); wrong index for the query. Too many indexes slow inserts/updates. Measure with execution plans and workload.",
            "متى لا يفيد الـ Index أو قد يضر بالأداء؟", answerAr: "في الجداول الصغيرة (المسح رخيص)، أو عند كثافة الكتابة العالية جدًا (تكلفة صيانة الـ index)، أو عندما يكون الـ index غير مناسب للاستعلام. كثرة الـ indexes تبطئ الإدراج والتحديث. قِس باستخدام execution plans وحمل العمل الفعلي.", level: QuestionLevel.Senior);
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "Indexes & Optimization",
            "What is a covering index?",
            "An index that contains all columns needed by a query (including in INCLUDE). The engine can satisfy the query from the index alone without key lookups, improving performance.",
            "ما هو Covering Index؟", answerAr: "index يحتوي على كل الأعمدة التي يحتاجها الاستعلام (بما فيها أعمدة `INCLUDE`). يستطيع المحرك تلبية الاستعلام من الـ index وحده دون key lookups، مما يحسّن الأداء.", level: QuestionLevel.MidLevel);

        // SQL & Database – Transactions
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "Transactions",
            "What are ACID properties?",
            "Atomicity: all or nothing. Consistency: valid state before and after. Isolation: concurrent transactions don't see uncommitted data in a harmful way. Durability: committed data persists.",
            "ما هي ACID Properties؟", answerAr: "Atomicity: كل شيء أو لا شيء. Consistency: حالة صالحة قبل المعاملة وبعدها. Isolation: المعاملات المتزامنة لا ترى بيانات غير مؤكدة (uncommitted) بشكل ضار. Durability: البيانات المؤكدة (committed) تظل محفوظة.");
        SeedQuestion(questions, subByNameAndCategory, "SQL & Database", "Transactions",
            "Explain isolation levels (e.g. Read Committed, Serializable).",
            "Read Uncommitted: dirty reads. Read Committed: no dirty reads. Repeatable Read: no dirty reads, repeatable reads. Serializable: full isolation. Higher levels reduce anomalies but can increase blocking and deadlocks.",
            "اشرح Isolation Levels (مثل Read Committed وSerializable).", answerAr: "`Read Uncommitted`: يسمح بالـ dirty reads. `Read Committed`: يمنع الـ dirty reads. `Repeatable Read`: يمنع الـ dirty reads ويضمن تكرار القراءة نفسها. `Serializable`: عزل كامل. المستويات الأعلى تقلل الشذوذ لكنها قد تزيد الـ blocking والـ deadlocks.", level: QuestionLevel.Senior);

        // JavaScript & Frontend – JavaScript (more)
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "JavaScript Fundamentals",
            "What is the difference between let, const, and var?",
            "let and const are block-scoped; const is read-only binding. var is function-scoped and hoisted. Prefer const by default; let when reassignment is needed; avoid var in new code.",
            "ما الفرق بين let وconst وvar؟", answerAr: "`let` و`const` نطاقهما الكتلة (block scope)، و`const` يمنع إعادة الإسناد للمتغير. `var` نطاقه الدالة ويخضع للـ hoisting. فضّل `const` افتراضيًا، و`let` عند الحاجة إلى إعادة الإسناد، وتجنب `var` في الكود الجديد.");
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "JavaScript Fundamentals",
            "Explain closures and a practical use.",
            "Closure: a function retains access to variables from its enclosing scope. Use for private state, factories, or callbacks. Be careful with loops and closures (use let or IIFE).",
            "اشرح الـ Closures واذكر استخدامًا عمليًا لها.", answerAr: "الـ closure: احتفاظ الدالة بالوصول إلى متغيرات النطاق المحيط بها. تُستخدم للحالة الخاصة (private state) والـ factories والـ callbacks. انتبه عند استخدامها مع الحلقات (استخدم `let` أو IIFE).", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "JavaScript Fundamentals",
            "What are Promises and async/await?",
            "Promises represent a future value or error. async/await is syntax for consuming promises: async functions return a promise; await pauses until the promise settles. Use for asynchronous flow without deep callback nesting.",
            "ما هي الـ Promises وasync/await؟", answerAr: "الـ Promise تمثل قيمة أو خطأً مستقبليًا. و`async/await` صيغة للتعامل مع الـ promises: دالة `async` تُرجع promise، و`await` يوقف التنفيذ مؤقتًا حتى تُحسم. تُستخدم لكتابة تدفق غير متزامن دون callbacks متداخلة بعمق.", level: QuestionLevel.MidLevel);

        // JavaScript & Frontend – React
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "React",
            "What is the virtual DOM and how does React use it?",
            "Virtual DOM is an in-memory representation of the UI. React diffs it with the previous version and updates the real DOM only where needed, reducing expensive DOM operations.",
            "ما هو الـ Virtual DOM وكيف يستخدمه React؟", answerAr: "الـ virtual DOM تمثيل لواجهة المستخدم في الذاكرة. يقارنه React بالنسخة السابقة ويحدّث الـ DOM الحقيقي في المواضع اللازمة فقط، فيقلل عمليات الـ DOM المكلفة.");
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "React",
            "Explain React hooks: useState and useEffect.",
            "useState holds component state; updating it triggers re-render. useEffect runs side effects after render; dependency array controls when it re-runs. Use for data fetch, subscriptions, or syncing with external systems.",
            "اشرح React Hooks: useState وuseEffect.", answerAr: "`useState` يحتفظ بحالة المكوّن، وتحديثها يؤدي إلى إعادة الرسم (re-render). `useEffect` ينفذ التأثيرات الجانبية بعد الرسم، وتتحكم مصفوفة التبعيات في توقيت إعادة تشغيله. يُستخدم لجلب البيانات أو الاشتراكات أو المزامنة مع أنظمة خارجية.", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "React",
            "What is the difference between controlled and uncontrolled components?",
            "Controlled: form state lives in React state; value and onChange are set by the parent. Uncontrolled: the DOM holds state; use refs to read. Prefer controlled for validation and single source of truth.",
            "ما الفرق بين Controlled وUncontrolled Components؟", answerAr: "الـ controlled: حالة النموذج محفوظة في React state، ويحدد المكوّن الأب `value` و`onChange`. الـ uncontrolled: الـ DOM هو من يحتفظ بالحالة، وتُقرأ عبر refs. فضّل الـ controlled للتحقق ولوجود مصدر واحد للحقيقة.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "React",
            "When would you use useMemo vs useCallback?",
            "useMemo memoizes a computed value; useCallback memoizes a function reference. Use to avoid unnecessary recalculations or child re-renders when passing callbacks. Don't over-optimize.",
            "متى تستخدم useMemo ومتى useCallback؟", answerAr: "`useMemo` يحفظ (memoize) قيمة محسوبة، و`useCallback` يحفظ مرجع دالة. استخدمهما لتجنب إعادة الحساب غير الضرورية أو إعادة رسم المكونات الأبناء عند تمرير callbacks. ولا تبالغ في التحسين.", level: QuestionLevel.Senior);

        // JavaScript & Frontend – TypeScript
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "TypeScript",
            "What are types vs interfaces in TypeScript?",
            "Both describe shapes. Interfaces can be extended and merged; types can do unions and mapped types. Prefer interface for object shapes; type for unions/intersections/aliases.",
            "ما الفرق بين types وinterfaces في TypeScript؟", answerAr: "كلاهما يصف أشكال البيانات. الـ interfaces يمكن توسيعها ودمجها، والـ types تدعم الـ unions والـ mapped types. فضّل `interface` لأشكال الكائنات، و`type` للـ unions والـ intersections والأسماء المستعارة (aliases).");
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "TypeScript",
            "Explain generics in TypeScript with an example.",
            "Generics parameterize types: function identity<T>(x: T): T { return x; }. Use for reusable, type-safe APIs (e.g. ApiResult<T>, Array<T>). Constrain with extends when needed.",
            "اشرح Generics في TypeScript مع مثال.", answerAr: "الـ generics تجعل الأنواع معاملات، مثل `function identity<T>(x: T): T { return x; }`. تُستخدم لبناء APIs قابلة لإعادة الاستخدام وآمنة الأنواع (مثل `ApiResult<T>` و`Array<T>`). وقيّدها بـ `extends` عند الحاجة.", level: QuestionLevel.Junior);
        SeedQuestion(questions, subByNameAndCategory, "JavaScript & Frontend", "TypeScript",
            "What is strict mode and why use it?",
            "Strict mode enables stricter checks (strictNullChecks, noImplicitAny, etc.). Catches more bugs at compile time. Enable in tsconfig.json; adopt gradually if migrating a large codebase.",
            "ما هو Strict Mode ولماذا تستخدمه؟", answerAr: "الـ strict mode يفعّل فحوصات أكثر صرامة (`strictNullChecks` و`noImplicitAny` وغيرها)، فيكتشف أخطاء أكثر وقت الترجمة. فعّله في `tsconfig.json`، واعتمده تدريجيًا إذا كنت تنقل مشروعًا كبيرًا.", level: QuestionLevel.MidLevel);

        // System Design & Architecture – Clean Architecture (more)
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "Clean Architecture",
            "What is the Dependency Rule?",
            "Dependencies point inward. Domain has no dependencies. Application depends on domain. Infrastructure and Presentation depend on Application (and domain). No outward dependencies from inner layers.",
            "ما هي Dependency Rule؟", answerAr: "تتجه التبعيات إلى الداخل. الـ Domain بلا أي تبعيات. الـ Application يعتمد على الـ Domain. الـ Infrastructure والـ Presentation يعتمدان على الـ Application (والـ Domain). لا توجد تبعيات من الطبقات الداخلية إلى الخارج.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "Clean Architecture",
            "Why keep the domain free of infrastructure concerns?",
            "Domain should model business rules only. Infrastructure (DB, HTTP, file system) changes over time. Keeping domain pure makes it testable and portable; you can swap implementations without changing core logic.",
            "لماذا نبقي الـ Domain خاليًا من Infrastructure Concerns؟", answerAr: "يجب أن ينمذج الـ Domain قواعد العمل فقط. أما البنية التحتية (قاعدة البيانات وHTTP ونظام الملفات) فتتغير مع الوقت. إبقاء الـ Domain نقيًا يجعله قابلًا للاختبار والنقل، ويمكنك تبديل التنفيذات دون تغيير المنطق الأساسي.", level: QuestionLevel.Senior);

        // System Design & Architecture – Microservices
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "Microservices",
            "What are the benefits and trade-offs of microservices?",
            "Benefits: independent deployability, scaling, technology diversity. Trade-offs: distributed complexity, network latency, eventual consistency, operational overhead. Use when team size and domain justify it.",
            "ما هي مزايا الـ Microservices وما الـ Trade-offs؟", answerAr: "المزايا: نشر مستقل، وقابلية للتوسع، وتنوع في التقنيات. المقايضات: تعقيد الأنظمة الموزعة، وزمن استجابة الشبكة، والاتساق النهائي (eventual consistency)، والعبء التشغيلي. استخدمها عندما يبرر ذلك حجم الفريق ومجال العمل.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "Microservices",
            "How do microservices communicate? When sync vs async?",
            "Sync: HTTP/gRPC for request-response. Async: message queues (e.g. RabbitMQ, Kafka) for events. Use sync when you need immediate response; async for decoupling, resilience, and event-driven flows.",
            "كيف تتواصل الـ Microservices؟ ومتى تختار Sync أو Async؟", answerAr: "المتزامن: HTTP أو gRPC بأسلوب الطلب والاستجابة. غير المتزامن: طوابير الرسائل (مثل RabbitMQ وKafka) للأحداث. استخدم المتزامن عندما تحتاج إلى رد فوري، وغير المتزامن لفك الارتباط والمرونة (resilience) والتدفقات المبنية على الأحداث.", level: QuestionLevel.Senior);
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "Microservices",
            "What is the API Gateway pattern?",
            "Single entry point for clients; routes to backend services, can aggregate responses, handle auth, rate limiting, and translation. Reduces round-trips and centralizes cross-cutting concerns.",
            "ما هو API Gateway Pattern؟", answerAr: "نقطة دخول واحدة للعملاء، توجّه الطلبات إلى خدمات الـ backend، ويمكنها تجميع الاستجابات ومعالجة المصادقة وتحديد المعدل (rate limiting) وتحويل الصيغ. تقلل عدد الرحلات بين العميل والخادم وتجمع الاهتمامات المشتركة (cross-cutting concerns) في مكان واحد.", level: QuestionLevel.Senior);

        // System Design & Architecture – CQRS & Event Sourcing
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "CQRS & Event Sourcing",
            "What is CQRS?",
            "Command Query Responsibility Segregation: separate read and write models. Commands change state; queries return data. Allows different scaling and storage for reads vs writes; can use different models per side.",
            "ما هو CQRS؟", answerAr: "Command Query Responsibility Segregation: فصل نموذج القراءة عن نموذج الكتابة. الـ commands تغيّر الحالة، والـ queries تُرجع البيانات. يسمح بتوسيع وتخزين مختلفين للقراءة والكتابة، ويمكن استخدام نماذج مختلفة لكل جانب.", level: QuestionLevel.MidLevel);
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "CQRS & Event Sourcing",
            "What is event sourcing in simple terms?",
            "Store changes as a log of events instead of current state. State is derived by replaying events. Enables audit, time-travel, and multiple read models. Complexity: storage, replay, and eventual consistency.",
            "ما هو Event Sourcing ببساطة؟", answerAr: "تخزين التغييرات كسجل أحداث بدلًا من تخزين الحالة الحالية، وتُستنتج الحالة بإعادة تشغيل الأحداث. يتيح التدقيق (audit) والعودة بالزمن وعدة نماذج قراءة. ومن تعقيداته: التخزين، وإعادة التشغيل، والاتساق النهائي.", level: QuestionLevel.Senior);
        SeedQuestion(questions, subByNameAndCategory, "System Design & Architecture", "CQRS & Event Sourcing",
            "When would you choose CQRS or event sourcing?",
            "CQRS: when read and write patterns differ significantly or you need different scalability. Event sourcing: when you need full history, audit, or complex event-driven logic. Both add complexity; use when benefits outweigh cost.",
            "متى تختار CQRS أو Event Sourcing؟", answerAr: "CQRS: عندما تختلف أنماط القراءة والكتابة اختلافًا واضحًا أو تحتاج إلى توسيع مختلف لكل منهما. Event Sourcing: عندما تحتاج إلى التاريخ الكامل أو التدقيق أو منطق معقد مبني على الأحداث. كلاهما يضيف تعقيدًا، فاستخدمه عندما تفوق الفائدة التكلفة.", level: QuestionLevel.Senior);

        foreach (var q in questions)
            q.CreatedAt = now;

        context.Questions.AddRange(questions);
        await context.SaveChangesAsync();
    }

    private static void SeedQuestion(
        List<Question> list,
        Dictionary<string, Dictionary<string, SubCategory>> subByNameAndCategory,
        string categoryName,
        string subCategoryName,
        string title,
        string answer,
        string? titleAr = null,
        QuestionLevel level = QuestionLevel.Junior,
        string? answerAr = null)
    {
        if (!subByNameAndCategory.TryGetValue(categoryName, out var subs) ||
            !subs.TryGetValue(subCategoryName, out var sub))
            return;

        list.Add(new Question
        {
            Title = title,
            TitleAr = titleAr ?? "",
            Answer = answer,
            AnswerAr = answerAr,
            CategoryId = sub.CategoryId,
            SubCategoryId = sub.Id,
            Level = level,
            IsActive = true
        });
    }
}
