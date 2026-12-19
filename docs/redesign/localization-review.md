# Context-aware technical localization: proposed corrections

**Status: waiting for approval. Nothing here has been applied to the database, the seeder or `content-ar.txt`.**

## Findings

- The database still holds English titles and answers plus the **old** `TitleAr` values. Those old titles translate terms (for example «الهندسة النظيفة», «حقن التبعيات») and are what the site shows today.
- My first draft (`content-ar.txt`) renamed all 6 categories and 20 modules and translated several terms in answers. It was never applied.

## Rules

1. Interface copy (navigation, buttons, messages, headings like «التعريف», «المميزات»): Arabic.
2. Technology, pattern, concept, category and module names: English, never transliterated, no Arabic-plus-English duplicates.
3. Titles and explanations: natural Arabic sentences around the English terms.
4. Code, identifiers, endpoints, URLs: untouched, left-to-right.
5. Meaning is never changed; doubtful source statements are flagged, not rewritten.

## Glossary (always English)

C#, .NET, ASP.NET Core, EF Core, React, TypeScript, JavaScript, SQL, System Design, Design Patterns, Clean Architecture, SOLID, Dependency Injection, Constructor Injection, Service Lifetime, Middleware, Request Pipeline, Authentication, Authorization, Encapsulation, Inheritance, Polymorphism, Abstract Class, Interface, Value Type, Reference Type, Boxing, Deadlock, thread, lock, concurrency, Index, Migration, Microservices, CQRS, Event Sourcing.

Arabic (general words): السؤال، الإجابة، الفرق، البيانات، الأداء، قاعدة البيانات، المستوى، الوحدة، التصنيف.

## Open decisions

- **Descriptive module names** (Language Basics, Query Performance, JavaScript Fundamentals, SQL & Database…): proposed to stay English, following the "category names in English" rule. The alternative is «أساسيات اللغة» style for the purely descriptive ones.
- **Level names**: currently «حديث التخرج / مبتدئ / متوسط / خبير» in the UI. Proposed to keep Arabic; the alternative is Fresh / Junior / Mid-Level / Senior.

## Source statements to review (translated faithfully, not changed)

- Q1: "value types are stored on the stack" is an oversimplification.
- Q6: "Transient: new instance per request" reads as per HTTP request; transient is per resolution.

## Categories

| # | English (stays in DB) | My draft | Proposed |
|---|---|---|---|
| 1 | C# | C# | C# |
| 2 | ASP.NET Core | ASP.NET Core | ASP.NET Core |
| 3 | Entity Framework | Entity Framework | Entity Framework |
| 4 | SQL & Database | SQL وقواعد البيانات | SQL & Database |
| 5 | JavaScript & Frontend | JavaScript وتطوير الواجهات | JavaScript & Frontend |
| 6 | System Design & Architecture | تصميم الأنظمة والمعمارية | System Design & Architecture |

## Modules

| # | English (stays in DB) | My draft | Proposed |
|---|---|---|---|
| 1 | Language Basics | أساسيات اللغة | Language Basics |
| 2 | OOP & Design Patterns | OOP وأنماط التصميم (Design Patterns) | OOP & Design Patterns |
| 3 | LINQ & Collections | LINQ والمجموعات (Collections) | LINQ & Collections |
| 4 | Async/Await & Threading | Async/Await وتعدد الخيوط (Threading) | Async/Await & Threading |
| 5 | MVC & Controllers | MVC وControllers | MVC & Controllers |
| 6 | Middleware & Pipeline | Middleware وخط معالجة الطلبات | Middleware & Pipeline |
| 7 | Dependency Injection | Dependency Injection | Dependency Injection |
| 8 | Authentication & Authorization | المصادقة والصلاحيات (Authentication & Authorization) | Authentication & Authorization |
| 9 | EF Core Basics | أساسيات EF Core | EF Core Basics |
| 10 | Migrations & Schema | Migrations ومخطط قاعدة البيانات | Migrations & Schema |
| 11 | Query Performance | أداء الاستعلامات | Query Performance |
| 12 | T-SQL Queries | استعلامات T-SQL | T-SQL Queries |
| 13 | Indexes & Optimization | الفهارس (Indexes) وتحسين الأداء | Indexes & Optimization |
| 14 | Transactions | المعاملات (Transactions) | Transactions |
| 15 | JavaScript Fundamentals | أساسيات JavaScript | JavaScript Fundamentals |
| 16 | React | React | React |
| 17 | TypeScript | TypeScript | TypeScript |
| 18 | Clean Architecture | Clean Architecture | Clean Architecture |
| 19 | Microservices | Microservices | Microservices |
| 20 | CQRS & Event Sourcing | CQRS وEvent Sourcing | CQRS & Event Sourcing |

## Question titles

| # | English source | Current | Proposed |
|---|---|---|---|
| 1 | What is the difference between value types and reference types in C#? | ما الفرق بين أنواع القيمة وأنواع المراجع في C#؟ | ما الفرق بين Value Types وReference Types في C#؟ |
| 2 | Explain the difference between var, object, and dynamic. | اشرح الفرق بين var و object و dynamic. | اشرح الفرق بين var وobject وdynamic. |
| 3 | What are the SOLID principles? | ما مبادئ SOLID؟ | ما هي SOLID Principles؟ |
| 4 | What is the difference between Task.Run and async/await? | ما الفرق بين Task.Run و async/await؟ | ما الفرق بين Task.Run وasync/await؟ |
| 5 | What is the request pipeline and how does middleware work? | ما خط أنابيب الطلب وكيف يعمل الـ Middleware؟ | ما هو الـ Request Pipeline وكيف يعمل الـ Middleware؟ |
| 6 | Describe the built-in DI service lifetimes in ASP.NET Core. | صف فترات حياة خدمات DI المدمجة في ASP.NET Core. | اشرح Service Lifetimes في الـ DI المدمج في ASP.NET Core. |
| 7 | What is the difference between IQueryable and IEnumerable in EF Core? | ما الفرق بين IQueryable و IEnumerable في EF Core؟ | ما الفرق بين IQueryable وIEnumerable في EF Core؟ |
| 8 | What is the difference between INNER JOIN and LEFT JOIN? | ما الفرق بين INNER JOIN و LEFT JOIN؟ | ما الفرق بين INNER JOIN وLEFT JOIN؟ |
| 9 | Explain the event loop and how async code runs in JavaScript. | اشرح حلقة الأحداث وكيف يعمل الكود غير المتزامن في JavaScript. | اشرح الـ Event Loop وكيف يعمل الـ async code في JavaScript. |
| 10 | What are the main layers in Clean Architecture? | ما الطبقات الرئيسية في الهندسة النظيفة؟ | ما هي الـ Layers الرئيسية في Clean Architecture؟ |
| 11 | What is boxing and unboxing? | ما الـ Boxing والـ Unboxing؟ | ما هو الـ Boxing والـ Unboxing؟ |
| 12 | Explain nullable value types (e.g. int?). | اشرح أنواع القيمة القابلة للإلغاء (مثل int؟). | اشرح Nullable Value Types (مثل int?). |
| 13 | What are string interpolation and verbatim strings? | ما تداخل النصوص والسلاسل الحرفية؟ | ما هما String Interpolation وVerbatim Strings؟ |
| 14 | What is the difference between == and Equals()? | ما الفرق بين == و Equals()؟ | ما الفرق بين == وEquals()؟ |
| 15 | What are pattern matching and switch expressions (C# 8+)? | ما التطابق النمطي وتعابير switch في C# 8+؟ | ما هما Pattern Matching وSwitch Expressions في C# 8+؟ |
| 16 | Explain encapsulation, inheritance, and polymorphism in C#. | اشرح التغليف والميراث وتعدد الأشكال في C#. | اشرح Encapsulation وInheritance وPolymorphism في C#. |
| 17 | What is the difference between abstract class and interface? | ما الفرق بين الكلاس المجرد والواجهة؟ | ما الفرق بين Abstract Class وInterface؟ |
| 18 | Describe the Repository and Unit of Work patterns. | صف نمطي Repository و Unit of Work. | اشرح Repository Pattern وUnit of Work Pattern. |
| 19 | What is the Factory pattern and when would you use it? | ما نمط المصنع ومتى تستخدمه؟ | ما هو Factory Pattern ومتى تستخدمه؟ |
| 20 | Explain dependency injection and constructor injection. | اشرح حقن التبعيات وحقن المنشئ. | اشرح Dependency Injection وConstructor Injection. |
| 21 | What is LINQ and what are deferred execution and immediate execution? | ما LINQ وما التنفيذ المؤجل والتنفيذ الفوري؟ | ما هو LINQ؟ وما الفرق بين Deferred Execution وImmediate Execution؟ |
| 22 | Explain the difference between IEnumerable and ICollection and IList. | اشرح الفرق بين IEnumerable و ICollection و IList. | اشرح الفرق بين IEnumerable وICollection وIList. |
| 23 | When would you use Dictionary vs List? | متى تستخدم Dictionary ومتى List؟ | متى تستخدم Dictionary ومتى تستخدم List؟ |
| 24 | What is the difference between Select and SelectMany? | ما الفرق بين Select و SelectMany؟ | ما الفرق بين Select وSelectMany؟ |
| 25 | What is ConfigureAwait(false) and when should you use it? | ما ConfigureAwait(false) ومتى تستخدمه؟ | ما هو ConfigureAwait(false) ومتى تستخدمه؟ |
| 26 | Explain lock, Monitor, and SemaphoreSlim. | اشرح lock و Monitor و SemaphoreSlim. | اشرح lock وMonitor وSemaphoreSlim. |
| 27 | What is a deadlock and how can you avoid it? | ما التوقف التعادلي وكيف تتجنبه؟ | ما هو الـ Deadlock وكيف تتجنبه؟ |
| 28 | What is the difference between ActionResult and IActionResult? | ما الفرق بين ActionResult و IActionResult؟ | ما الفرق بين ActionResult وIActionResult؟ |
| 29 | Explain model binding and validation in ASP.NET Core. | اشرح ربط النماذج والتحقق في ASP.NET Core. | اشرح Model Binding وValidation في ASP.NET Core. |
| 30 | What are API versioning strategies? | ما استراتيجيات إصدارات الـ API؟ | ما هي استراتيجيات API Versioning؟ |
| 31 | How do you implement global exception handling in ASP.NET Core? | كيف تنفذ معالجة الاستثناءات العامة في ASP.NET Core؟ | كيف تنفذ Global Exception Handling في ASP.NET Core؟ |
| 32 | What is the order of middleware that you should typically use? | ما ترتيب الـ Middleware الذي يجب استخدامه عادة؟ | ما الترتيب المعتاد للـ Middleware؟ |
| 33 | How would you create custom middleware? | كيف تنشئ Middleware مخصصًا؟ | كيف تنشئ Custom Middleware؟ |
| 34 | When would you use Transient vs Scoped vs Singleton? | متى تستخدم Transient ومتى Scoped ومتى Singleton؟ | متى تستخدم Transient ومتى Scoped ومتى Singleton؟ |
| 35 | What is the difference between AddDbContext and AddDbContextPool? | ما الفرق بين AddDbContext و AddDbContextPool؟ | ما الفرق بين AddDbContext وAddDbContextPool؟ |
| 36 | What is the difference between authentication and authorization? | ما الفرق بين المصادقة والتفويض؟ | ما الفرق بين Authentication وAuthorization؟ |
| 37 | Explain JWT bearer authentication flow. | اشرح تدفق مصادقة JWT Bearer. | اشرح JWT Bearer Authentication Flow. |
| 38 | What are policy-based authorization and requirement handlers? | ما التفويض القائم على السياسات ومعالجات المتطلبات؟ | ما هي Policy-based Authorization وRequirement Handlers؟ |
| 39 | What is change tracking and when is it used? | ما تتبع التغييرات ومتى يُستخدم؟ | ما هو Change Tracking ومتى يُستخدم؟ |
| 40 | Explain eager loading, explicit loading, and lazy loading. | اشرح التحميل الشره والصريح والكسلان. | اشرح Eager Loading وExplicit Loading وLazy Loading. |
| 41 | What is the N+1 query problem and how do you fix it? | ما مشكلة استعلام N+1 وكيف تحلها؟ | ما هي مشكلة N+1 Query وكيف تحلها؟ |
| 42 | What are EF Core migrations and how do you add one? | ما ترحيلات EF Core وكيف تضيف واحدة؟ | ما هي EF Core Migrations وكيف تضيف واحدة؟ |
| 43 | How do you handle sensitive data in migrations (e.g. connection strings)? | كيف تتعامل مع البيانات الحساسة في الترحيلات؟ | كيف تتعامل مع البيانات الحساسة (مثل Connection Strings) في الـ Migrations؟ |
| 44 | What is a shadow property and when would you use it? | ما الخاصية الظلية ومتى تستخدمها؟ | ما هي Shadow Property ومتى تستخدمها؟ |
| 45 | How do you log or inspect the SQL generated by EF Core? | كيف تسجل أو تفحص الـ SQL المُنشأ من EF Core؟ | كيف تسجّل أو تفحص الـ SQL الذي يولّده EF Core؟ |
| 46 | What are compiled queries and when are they useful? | ما الاستعلامات المترجمة ومتى تكون مفيدة؟ | ما هي Compiled Queries ومتى تكون مفيدة؟ |
| 47 | How would you optimize a slow EF Core query? | كيف تحسن استعلام EF Core البطيء؟ | كيف تحسّن أداء EF Core Query بطيء؟ |
| 48 | What is the difference between WHERE and HAVING? | ما الفرق بين WHERE و HAVING؟ | ما الفرق بين WHERE وHAVING؟ |
| 49 | Explain CTEs (Common Table Expressions) and when to use them. | اشرح تعابير الجدول الشائعة (CTE) ومتى تستخدمها. | اشرح Common Table Expressions (CTEs) ومتى تستخدمها. |
| 50 | What are window functions? Give examples. | ما دوال النافذة؟ أعطِ أمثلة. | ما هي Window Functions؟ اذكر أمثلة. |
| 51 | What is a clustered vs non-clustered index? | ما الفرق بين الفهرس العنقودي وغير العنقودي؟ | ما الفرق بين Clustered Index وNon-clustered Index؟ |
| 52 | When would an index not help or even hurt performance? | متى لا يفيد الفهرس أو يضر بالأداء؟ | متى لا يفيد الـ Index أو قد يضر بالأداء؟ |
| 53 | What is a covering index? | ما الفهرس المغلق؟ | ما هو Covering Index؟ |
| 54 | What are ACID properties? | ما خصائص ACID؟ | ما هي ACID Properties؟ |
| 55 | Explain isolation levels (e.g. Read Committed, Serializable). | اشرح مستويات العزل (مثل Read Committed و Serializable). | اشرح Isolation Levels (مثل Read Committed وSerializable). |
| 56 | What is the difference between let, const, and var? | ما الفرق بين let و const و var؟ | ما الفرق بين let وconst وvar؟ |
| 57 | Explain closures and a practical use. | اشرح الإغلاقات واستخدامًا عمليًا. | اشرح الـ Closures واذكر استخدامًا عمليًا لها. |
| 58 | What are Promises and async/await? | ما الـ Promises و async/await؟ | ما هي الـ Promises وasync/await؟ |
| 59 | What is the virtual DOM and how does React use it? | ما الـ Virtual DOM وكيف يستخدمه React؟ | ما هو الـ Virtual DOM وكيف يستخدمه React؟ |
| 60 | Explain React hooks: useState and useEffect. | اشرح خطافات React: useState و useEffect. | اشرح React Hooks: useState وuseEffect. |
| 61 | What is the difference between controlled and uncontrolled components? | ما الفرق بين المكونات المتحكم بها وغير المتحكم بها؟ | ما الفرق بين Controlled وUncontrolled Components؟ |
| 62 | When would you use useMemo vs useCallback? | متى تستخدم useMemo ومتى useCallback؟ | متى تستخدم useMemo ومتى useCallback؟ |
| 63 | What are types vs interfaces in TypeScript? | ما الفرق بين types و interfaces في TypeScript؟ | ما الفرق بين types وinterfaces في TypeScript؟ |
| 64 | Explain generics in TypeScript with an example. | اشرح الأنواع العامة في TypeScript مع مثال. | اشرح Generics في TypeScript مع مثال. |
| 65 | What is strict mode and why use it? | ما الوضع الصارم ولماذا تستخدمه؟ | ما هو Strict Mode ولماذا تستخدمه؟ |
| 66 | What is the Dependency Rule? | ما قاعدة التبعيات؟ | ما هي Dependency Rule؟ |
| 67 | Why keep the domain free of infrastructure concerns? | لماذا نبقي النطاق خاليًا من البنية التحتية؟ | لماذا نبقي الـ Domain خاليًا من Infrastructure Concerns؟ |
| 68 | What are the benefits and trade-offs of microservices? | ما فوائد وتضحيات الخدمات المصغرة؟ | ما هي مزايا الـ Microservices وما الـ Trade-offs؟ |
| 69 | How do microservices communicate? When sync vs async? | كيف تتواصل الخدمات المصغرة؟ متى تزامني ومتى غير تزامني؟ | كيف تتواصل الـ Microservices؟ ومتى تختار Sync أو Async؟ |
| 70 | What is the API Gateway pattern? | ما نمط بوابة الـ API؟ | ما هو API Gateway Pattern؟ |
| 71 | What is CQRS? | ما CQRS؟ | ما هو CQRS؟ |
| 72 | What is event sourcing in simple terms? | ما تخزين الأحداث باختصار؟ | ما هو Event Sourcing ببساطة؟ |
| 73 | When would you choose CQRS or event sourcing? | متى تختار CQRS أو تخزين الأحداث؟ | متى تختار CQRS أو Event Sourcing؟ |

## Answer wording (7 answers change; other answers unchanged from content-ar.txt)

### Q2

- English: var is compile-time type inference. object is the base type that can hold any reference type via boxing. dynamic defers type resolution to runtime and allows late binding.
- Draft: `var` هو استنتاج للنوع وقت الترجمة (compile time). `object` هو النوع الأساسي الذي يمكنه حمل أي نوع، مع الـ boxing لأنواع القيمة. `dynamic` يؤجل تحديد النوع إلى وقت التشغيل (runtime) ويسمح بالربط المتأخر (late binding).
- Proposed: `var` هو Type Inference وقت الـ compile time. `object` هو النوع الأساسي الذي يمكنه حمل أي نوع، مع الـ boxing لأنواع القيمة. `dynamic` يؤجل تحديد النوع إلى الـ runtime ويسمح بالـ late binding.

### Q4

- English: Task.Run offloads work to a thread-pool thread. async/await is for I/O-bound work and releases the thread while waiting. Use async/await for I/O; Task.Run only when you need to offload CPU-bound work.
- Draft: `Task.Run` ينقل العمل إلى خيط من الـ thread pool. أما `async/await` فمخصص للعمليات المعتمدة على الإدخال والإخراج (I/O-bound) ويحرر الخيط أثناء الانتظار. استخدم `async/await` مع عمليات الـ I/O، و`Task.Run` فقط عندما تحتاج إلى نقل عمل معتمد على المعالج (CPU-bound).
- Proposed: `Task.Run` ينقل العمل إلى thread من الـ thread pool. أما `async/await` فمخصص للعمليات الـ I/O-bound ويحرر الـ thread أثناء الانتظار. استخدم `async/await` مع عمليات الـ I/O، و`Task.Run` فقط عندما تحتاج إلى نقل عمل CPU-bound.

### Q9

- English: The event loop processes the call stack, then the microtask queue (e.g. Promises), then the macrotask queue (e.g. setTimeout). This allows non-blocking I/O and concurrent execution.
- Draft: يعالج الـ event loop الـ call stack، ثم طابور الـ microtasks (مثل الـ Promises)، ثم طابور الـ macrotasks (مثل `setTimeout`). وهذا يسمح بعمليات I/O غير حاجبة (non-blocking) وبتنفيذ المهام بشكل متداخل (concurrency).
- Proposed: يعالج الـ event loop الـ call stack، ثم طابور الـ microtasks (مثل الـ Promises)، ثم طابور الـ macrotasks (مثل `setTimeout`). وهذا يسمح بعمليات I/O غير حاجبة (non-blocking) وبالـ concurrency.

### Q16

- English: Encapsulation: hide internals with private/protected. Inheritance: derive from a base class. Polymorphism: override methods so the runtime type determines which implementation runs.
- Draft: التغليف: إخفاء التفاصيل الداخلية باستخدام `private` أو `protected`. الوراثة: الاشتقاق من كلاس أساسي. تعدد الأشكال: عمل override للدوال بحيث يحدد النوع وقت التشغيل أي تنفيذ يعمل.
- Proposed: Encapsulation: إخفاء التفاصيل الداخلية باستخدام `private` أو `protected`. Inheritance: الاشتقاق من كلاس أساسي. Polymorphism: عمل override للدوال بحيث يحدد النوع وقت التشغيل أي تنفيذ يعمل.

### Q26

- English: lock is syntactic sugar for Monitor.Enter/Exit; one thread at a time. SemaphoreSlim allows N concurrent threads. Use lock for simple mutual exclusion; SemaphoreSlim for limiting concurrency.
- Draft: `lock` صيغة مختصرة (syntactic sugar) لـ `Monitor.Enter/Exit`، وتسمح بخيط واحد في كل مرة. `SemaphoreSlim` يسمح بعدد N من الخيوط في الوقت نفسه. استخدم `lock` للاستبعاد المتبادل البسيط، و`SemaphoreSlim` لتقييد عدد العمليات المتزامنة (concurrency).
- Proposed: `lock` صيغة مختصرة (syntactic sugar) لـ `Monitor.Enter/Exit`، وتسمح بـ thread واحد في كل مرة. `SemaphoreSlim` يسمح بعدد N من الـ threads في الوقت نفسه. استخدم `lock` للـ mutual exclusion البسيط، و`SemaphoreSlim` لتحديد الـ concurrency.

### Q27

- English: Deadlock: two or more threads wait for each other's locks. Avoid by locking in a consistent order, using timeouts, or avoiding nested locks. Prefer async over blocking locks where possible.
- Draft: الـ deadlock: أن ينتظر خيطان أو أكثر أقفال بعضها. تجنبه بأخذ الأقفال بترتيب ثابت، أو باستخدام مهلات زمنية (timeouts)، أو بتجنب الأقفال المتداخلة. وفضّل `async` على الأقفال الحاجبة كلما أمكن.
- Proposed: الـ deadlock: أن ينتظر اثنان من الـ threads أو أكثر الـ locks التي يحملها الآخر. تجنبه بأخذ الـ locks بترتيب ثابت، أو باستخدام مهلات زمنية (timeouts)، أو بتجنب الـ nested locks. وفضّل `async` على الـ blocking locks كلما أمكن.

### Q36

- English: Authentication: who you are (identity). Authorization: what you are allowed to do (permissions). Middleware order: UseAuthentication then UseAuthorization; both required for [Authorize].
- Draft: المصادقة: من أنت (الهوية). الصلاحيات: ما الذي يُسمح لك بفعله (الأذونات). ترتيب الـ middleware: `UseAuthentication` ثم `UseAuthorization`، وكلاهما مطلوب لعمل `[Authorize]`.
- Proposed: Authentication: من أنت (الهوية). Authorization: ما الذي يُسمح لك بفعله (الأذونات). ترتيب الـ middleware: `UseAuthentication` ثم `UseAuthorization`، وكلاهما مطلوب ليعمل `[Authorize]`.

