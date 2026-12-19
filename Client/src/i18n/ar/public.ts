/** Arabic copy for the public site. */
export const home = {
  titleBefore: "ادخل مقابلة",
  titleMark: ".NET",
  titleAfter: "وأنت مستعد.",
  lead: "أسئلة مقابلات تقنية مع إجابات نموذجية. اختر موضوعًا، أجب في ذهنك، ثم تحقق من إجابتك.",
  searchAria: "ابحث في الموضوعات والوحدات",
  searchPlaceholder: "ابحث في الموضوعات: LINQ، ‏Middleware، ‏SQL…",
  quickFilters: "تصفية سريعة",
  all: "الكل",
  ladderTitle: "أو ابدأ من مستواك",
  levelHints: ["أساسيات أول وظيفة", "العمل اليومي مع الـ framework", "قرارات التصميم والمقايضات", "المعمارية والتعمق"],
  asked: "ماذا ستُسأل؟",
  technologies: "التقنيات",
  pickModule: "اختر الوحدة",
  allModules: "كل الوحدات",
  practise: (count: string) => `تدرّب على ${count}`,
  showAll: (count: string) => `اعرض كل ${count}`,
  showLess: "عرض أقل",
  studyModule: "ادرس هذه الوحدة",
  openTopic: (name: string) => `صفحة ${name}`,
  noneHere: "لا توجد أسئلة مطابقة هنا. اختر وحدة أو تقنية أخرى.",
  questionsFailed: "تعذر تحميل الأسئلة.",
  browseAll: "تصفح كل الأسئلة",
  matching: (n: number) => `موضوعات مطابقة: ${n}`,
  loadingTopics: "جارٍ تحميل الموضوعات",
  loadFailed: "تعذر تحميل الموضوعات:",
  emptyTitle: "لا توجد موضوعات بعد",
  emptyText: "تظهر التصنيفات هنا بمجرد أن ينشرها المشرف.",
  noMatch: (term: string) => `لا يوجد موضوع يطابق «${term}»`,
  noMatchText: "جرّب كلمة أقصر، أو امسح البحث لعرض المنهج كاملًا. للبحث داخل الأسئلة استخدم بنك الأسئلة.",
  searchInBank: "ابحث في بنك الأسئلة",
  modulesPending: "وحدات هذا الموضوع قيد الإعداد.",
};

export const bank = {
  title: "بنك الأسئلة",
  fetching: "جارٍ جلب الأسئلة…",
  searchAria: "ابحث في الأسئلة والإجابات",
  searchPlaceholder: "ابحث بالعربية أو بمصطلح تقني: الفرق، ‏Scoped…",
  topicFilter: "التصفية حسب الموضوع",
  allTopics: "كل الموضوعات",
  loadingQuestions: "جارٍ تحميل الأسئلة",
  loadFailed: "تعذر تحميل الأسئلة. تحقق من الاتصال.",
  emptyTitle: "لا توجد أسئلة مطابقة",
  emptyText: "غيّر كلمة البحث أو المستوى أو الموضوع.",
  showAll: "اعرض كل الأسئلة",
};

export const topicPage = {
  fallbackDescription: "تنقّل بين الوحدات، أو ابدأ من السؤال الأول.",
  startFirst: "ابدأ من السؤال الأول",
  preparing: "أسئلة هذا الموضوع قيد الإعداد.",
  loadFailed: "تعذر تحميل الموضوع.",
  modules: "الوحدات",
  noModules: "لا توجد وحدات في هذا الموضوع بعد.",
  pending: "أسئلة هذا الموضوع قيد الإعداد.",
  openBank: "تصفح بنك الأسئلة",
};

export const modulePage = {
  intro: "اقرأ السؤال، وأجب بصوت مسموع، ثم افتحه للمقارنة.",
  emptyAtLevel: "لا توجد أسئلة في هذا المستوى بعد",
  empty: "لا توجد أسئلة بعد",
  tryAnotherLevel: "جرّب مستوى آخر في هذه الوحدة.",
  pending: "هذه الوحدة قيد الإعداد.",
  showAllLevels: "اعرض كل المستويات",
  pickAnother: "اختر موضوعًا آخر",
  loadFailed: "تعذر تحميل الوحدة.",
};

export const reader = {
  loading: "جارٍ تحميل السؤال",
  unavailable: "هذا السؤال غير متاح",
  unavailableText: "ربما حُذف، أو أن الرابط غير صحيح.",
  openBank: "افتح بنك الأسئلة",
  questionsIn: (module: string) => `أسئلة ${module}`,
  position: (i: number, n: number) => `السؤال ${i} من ${n}`,
  allInModule: "كل أسئلة الوحدة",
  answer: "الإجابة النموذجية",
  notTranslated: "هذه الإجابة لم تُترجم بعد، وتظهر بنصها الإنجليزي.",
  navigation: "التنقل بين الأسئلة",
  previous: "السؤال السابق",
  next: "السؤال التالي",
  first: "أول سؤال في هذه الوحدة",
  last: "آخر سؤال في هذه الوحدة",
  loadFailed: "تعذر تحميل السؤال.",
};

export const login = {
  slogan: "الإجابات الجيدة تبدأ بأسئلة جيدة.",
  brandText: "سجّل الدخول لكتابة الأسئلة وتنظيم الموضوعات وإدارة الصلاحيات.",
  studying: "تذاكر للمقابلة؟ لا تحتاج إلى حساب.",
  browse: "تصفح المنهج",
  title: "تسجيل الدخول",
  audience: "لمشرفي المحتوى وأعضاء الفريق.",
  email: "البريد الإلكتروني",
  password: "كلمة المرور",
  show: "إظهار كلمة المرور",
  hide: "إخفاء كلمة المرور",
  submitting: "جارٍ تسجيل الدخول…",
  submit: "دخول",
  noAccount: "ليس لديك حساب، أو نسيت كلمة المرور؟ اطلب من المشرف.",
  back: "العودة إلى الموقع",
  success: "تم تسجيل الدخول.",
  invalid: "بيانات الدخول غير صحيحة.",
};

export const footer = {
  about: "أسئلة مقابلات \u200E.NET Core مع إجابات نموذجية، مرتبة حسب الموضوع والمستوى.",
  nav: "روابط الأسفل",
  admin: "دخول المشرفين",
};

export const notFound = {
  title: "هذه الصفحة خارج المنهج.",
  text: "الصفحة التي طلبتها غير موجودة، أو نُقلت.",
  home: "إلى كل الموضوعات",
  back: "رجوع",
};
