-- Angular: restore the owner's 60 questions in their original order and publish them.
-- Needs migration AddQuestionDisplayOrder. Take a verified backup first. Runs once; all or nothing.
SET XACT_ABORT ON;
SET NOCOUNT ON;
BEGIN TRANSACTION;

DECLARE @category int = (SELECT Id FROM Categories WHERE Name = N'Angular');
IF @category IS NULL OR (SELECT COUNT(*) FROM Questions WHERE CategoryId = @category) <> 56
    THROW 50001, N'Expected the Angular category with its 56 questions; nothing was changed.', 1;
DECLARE @order TABLE (SeedKey nvarchar(200) PRIMARY KEY, Position int NOT NULL);
INSERT INTO @order VALUES
  (N'angular-01-what-is-angular', 1),
  (N'angular-02-architecture', 2),
  (N'angular-03-spa-vs-mpa', 3),
  (N'angular-04-flex-layout', 4),
  (N'angular-05-service-stateful-stateless', 5),
  (N'angular-06-forroot-vs-forchild', 6),
  (N'angular-07-shared-modules-lazy', 7),
  (N'angular-08-viewchild-vs-contentchild', 8),
  (N'angular-09-providedin-service', 9),
  (N'angular-10-navigate-vs-navigatebyurl', 10),
  (N'angular-11-eager-lazy-preloading', 11),
  (N'angular-12-directives-types', 12),
  (N'angular-13-singleton-and-modularity', 13),
  (N'angular-14-performance-optimization', 14),
  (N'angular-15-change-detection-strategy', 15),
  (N'angular-16-view-encapsulation', 16),
  (N'angular-17-pipe-vs-directive', 17),
  (N'angular-18-http-client-and-providehttpclient', 18),
  (N'angular-19-lifecycle-hooks', 19),
  (N'angular-20-constructor-vs-ngoninit', 21),
  (N'angular-22-viewchild-vs-viewchildren', 22),
  (N'angular-23-contentchild-vs-contentchildren', 23),
  (N'angular-24-how-angular-boots', 24),
  (N'angular-25-provide-and-inject-service', 25),
  (N'angular-26-error-handling', 26),
  (N'angular-27-browsermodule-vs-commonmodule', 27),
  (N'angular-28-cli-generate-class', 28),
  (N'angular-29-interpolation', 29),
  (N'angular-30-bootstrapping-module', 30),
  (N'angular-31-base-href', 31),
  (N'angular-32-component-vs-directive', 32),
  (N'angular-33-ngif-vs-hidden', 33),
  (N'angular-34-ngshow-nghide-equivalent', 34),
  (N'angular-35-when-to-use-service', 35),
  (N'angular-36-component-vs-module', 36),
  (N'angular-37-angularjs-vs-angular', 37),
  (N'angular-38-route-guards', 38),
  (N'angular-39-ngtemplateoutlet', 39),
  (N'angular-40-ng-container-vs-ng-template', 40),
  (N'angular-42-ng-content', 42),
  (N'angular-44-value-vs-ngvalue', 44),
  (N'angular-45-angular-universal-ssr', 45),
  (N'angular-46-path-vs-hash-location-strategy', 46),
  (N'angular-47-ng-valid-required-selectors', 47),
  (N'angular-48-authentication-vs-authorization', 48),
  (N'angular-49-dependency-injection-pattern', 49),
  (N'angular-50-data-binding-types', 50),
  (N'angular-51-component-metadata', 51),
  (N'angular-52-angular-material', 52),
  (N'angular-53-transpiling-vs-compilation', 53),
  (N'angular-55-project-structure', 55),
  (N'angular-56-viewcontainerref', 56),
  (N'angular-57-templateref', 57),
  (N'angular-58-elementref', 58),
  (N'angular-59-elementref-vs-templateref', 59),
  (N'angular-60-viewchild-read-and-static', 60);
UPDATE q SET q.DisplayOrder = o.Position, q.IsActive = 1
FROM Questions q JOIN @order o ON o.SeedKey = q.Title WHERE q.CategoryId = @category;
IF @@ROWCOUNT <> 56 THROW 50002, N'Some Angular questions did not match; nothing was changed.', 1;
UPDATE Questions SET TitleAr = N'ما الفرق بين الـ Constructor و ngOnInit؟', AnswerAr = N'### الفرق بينهما:
- **`constructor`:**
  - تابع لـ Class الـ TypeScript، يُستدعى أولًا قبل جميع الـ Lifecycle Hooks.
  - وظيفته الأساسية تهيئة الحقول الأولية وحقن التبعيات (Dependency Injection)، وفي Angular الحديثة يمكن أيضًا حقن التبعيات عبر دالة `inject()`.
  - لا تكون مدخلات `@Input()` جاهزة داخله بعد، ولا يُنصح بوضع منطق معقد أو استدعاءات HTTP داخله لتسهيل الاختبارات.

- **`ngOnInit`:**
  - هو Angular Lifecycle Hook يُستدعى بعد أن تنشئ Angular المكون وتضبط قيم `@Input()` الخاصة به.
  - مصمم لتهيئة بيانات المكون، جلب البيانات من الـ Services، وبدء الاشتراكات الأولية.'
WHERE CategoryId = @category AND Title = N'angular-20-constructor-vs-ngoninit';
IF @@ROWCOUNT <> 1 THROW 50003, N'Question 21 was not found; nothing was changed.', 1;

DECLARE @topic int, @question int;
-- 20
SET @topic = (SELECT Id FROM SubCategories WHERE CategoryId = @category AND Name = N'Components & Lifecycle');
INSERT INTO Questions (Title, TitleAr, Answer, AnswerAr, CategoryId, SubCategoryId, Level, IsActive, DisplayOrder)
VALUES (N'angular-20-is-constructor-a-lifecycle-hook', N'هل الـ Constructor يُعدّ Lifecycle Hook؟', N'', N'**الإجابة المباشرة:** لا، الـ `constructor` **ليس** Angular Lifecycle Hook؛ بل هو ميزة تابعة للغة TypeScript / JavaScript تُنفَّذ عند إنشاء الكائن في الذاكرة.

لذلك لا تضع فيه منطقًا يعتمد على قيم `@Input()`؛ استخدم `ngOnInit` لذلك.', @category, @topic, 0, 1, 20);
SET @question = SCOPE_IDENTITY();
INSERT INTO QuestionExamples (QuestionId, Title, Explanation, Code, Language, Type, DisplayOrder) VALUES (@question, N'الفصل الصحيح بين حقن التبعيات وتهيئة المكون في ngOnInit', N'قيمة `questionId` القادمة من `@Input()` تكون متاحة داخل `ngOnInit` بينما تكون `undefined` في الـ `constructor`.', N'@Component({ selector: ''app-detail'', template: ''...'' })
export class DetailComponent implements OnInit {
  @Input() questionId!: number;
  private readonly service = inject(QuestionService);

  ngOnInit() {
    this.service.getById(this.questionId).subscribe();
  }
}', N'typescript', 1, 1);
INSERT INTO QuestionReferences (QuestionId, Title, Url, DisplayOrder) VALUES (@question, N'Component Lifecycle (ngOnInit) — angular.dev', N'https://angular.dev/guide/components/lifecycle#ngoninit', 1);
-- 41
SET @topic = (SELECT Id FROM SubCategories WHERE CategoryId = @category AND Name = N'Templates & Data Binding');
INSERT INTO Questions (Title, TitleAr, Answer, AnswerAr, CategoryId, SubCategoryId, Level, IsActive, DisplayOrder)
VALUES (N'angular-41-ng-container', N'ماذا تعرف عن ng-container؟', N'', N'**`<ng-container>`** حاوية منطقية لا تضيف أي وسم إلى الـ DOM النهائي:

- تُستخدم لتجميع العناصر أو تطبيق Directives (مثل `*ngIf` أو `*ngFor` أو `ngTemplateOutlet`) **دون إضافة `<div>` إضافي** قد يفسد تنسيق CSS (مثل Flexbox/Grid).
- **يُعرض محتواها مباشرة** في الوضع الافتراضي ما لم يُمنع بشرط.', @category, @topic, 1, 1, 41);
SET @question = SCOPE_IDENTITY();
INSERT INTO QuestionExamples (QuestionId, Title, Explanation, Code, Language, Type, DisplayOrder) VALUES (@question, N'تجميع العناصر دون عنصر DOM إضافي', N'`ng-container` يحمل الشرط دون أن يضيف وسمًا بين `<ul>` و`<li>`.', N'<ul>
  <ng-container *ngIf="items.length">
    <li *ngFor="let item of items">{{ item.name }}</li>
  </ng-container>
</ul>', N'html', 1, 1);
INSERT INTO QuestionReferences (QuestionId, Title, Url, DisplayOrder) VALUES (@question, N'ng-container — angular.dev', N'https://angular.dev/api/core/ng-container', 1);
-- 43
SET @topic = (SELECT Id FROM SubCategories WHERE CategoryId = @category AND Name = N'Templates & Data Binding');
INSERT INTO Questions (Title, TitleAr, Answer, AnswerAr, CategoryId, SubCategoryId, Level, IsActive, DisplayOrder)
VALUES (N'angular-43-ng-template', N'ماذا تعرف عن ng-template؟', N'', N'**`<ng-template>`** يعرّف قالبًا (Template) خاملًا **لا يُعرض في الـ DOM افتراضيًا** عند تحميل الصفحة.

- يُستخدم كقالب ديناميكي يُعرض فقط عند استدعائه عبر Directive مثل `ngIf ... else` أو `ngTemplateOutlet`، أو برمجيًا عبر `TemplateRef` و`ViewContainerRef`.', @category, @topic, 1, 1, 43);
SET @question = SCOPE_IDENTITY();
INSERT INTO QuestionExamples (QuestionId, Title, Explanation, Code, Language, Type, DisplayOrder) VALUES (@question, N'قالب لا يظهر إلا عند استدعائه', N'القالب `emptyTpl` لا يُعرض إلا عندما تكون القائمة فارغة.', N'<p *ngIf="items.length; else emptyTpl">{{ items.length }}</p>

<ng-template #emptyTpl>
  <p>لا توجد عناصر حاليًا.</p>
</ng-template>', N'html', 1, 1);
INSERT INTO QuestionReferences (QuestionId, Title, Url, DisplayOrder) VALUES (@question, N'ng-template — angular.dev', N'https://angular.dev/api/core/ng-template', 1);
-- 54
SET @topic = (SELECT Id FROM SubCategories WHERE CategoryId = @category AND Name = N'Routing & Guards');
INSERT INTO Questions (Title, TitleAr, Answer, AnswerAr, CategoryId, SubCategoryId, Level, IsActive, DisplayOrder)
VALUES (N'angular-54-lazy-loading', N'ما هو الـ Lazy Loading؟', N'', N'هو أسلوب يسمح لك بتحميل أجزاء من التطبيق فقط عند الحاجة إليها، بدلًا من تحميل التطبيق بالكامل مقدمًا عندما يصل المستخدم إلى الموقع لأول مرة؛ ويؤدي ذلك إلى تحسين وقت التحميل الأولي والأداء العام لتطبيق Angular بشكل كبير، خاصة في المشاريع الكبيرة والمعقدة.

في Angular يتم ذلك على مستوى المسارات عبر `loadComponent` أو `loadChildren`.', @category, @topic, 1, 1, 54);
SET @question = SCOPE_IDENTITY();
INSERT INTO QuestionExamples (QuestionId, Title, Explanation, Code, Language, Type, DisplayOrder) VALUES (@question, N'تحميل مسار عند الحاجة فقط', N'تعريف مسار كسول باستخدام `loadComponent`.', N'export const routes: Routes = [
  {
    path: ''dashboard'',
    loadComponent: () => import(''./dashboard/dashboard.component'').then(m => m.DashboardComponent),
  },
];', N'typescript', 1, 1);
INSERT INTO QuestionReferences (QuestionId, Title, Url, DisplayOrder) VALUES (@question, N'Lazy-loading routes — angular.dev', N'https://angular.dev/guide/routing/define-routes#lazily-loaded-routes', 1);

IF (SELECT COUNT(*) FROM Questions WHERE CategoryId = @category AND IsActive = 1) <> 60
   OR (SELECT COUNT(*) FROM Questions WHERE CategoryId = @category) <> 60
   OR (SELECT COUNT(DISTINCT DisplayOrder) FROM Questions WHERE CategoryId = @category AND DisplayOrder BETWEEN 1 AND 60) <> 60
    THROW 50004, N'Verification failed; nothing was changed.', 1;

COMMIT TRANSACTION;
