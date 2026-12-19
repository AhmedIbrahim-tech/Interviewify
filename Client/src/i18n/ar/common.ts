/**
 * Arabic UI strings shared across the app. Arabic is the only supported language;
 * a future English edition can mirror the shape of these modules.
 */

const plural = new Intl.PluralRules("ar");

/** Arabic count agreement: counted("سؤال", "سؤالان", "أسئلة", "سؤالًا", n). */
function counted(one: string, two: string, few: string, many: string, n: number): string {
  if (n === 0) return `لا ${few}`;
  const form = plural.select(n);
  if (form === "one") return `${one} واحد`;
  if (form === "two") return two;
  if (form === "few") return `${n} ${few}`;
  if (form === "many") return `${n} ${many}`;
  return `${n} ${one}`;
}

export const counts = {
  questions: (n: number) => counted("سؤال", "سؤالان", "أسئلة", "سؤالًا", n),
  modules: (n: number) =>
    n === 0 ? "لا وحدات" : n === 1 ? "وحدة واحدة" : n === 2 ? "وحدتان" : plural.select(n) === "few" ? `${n} وحدات` : `${n} وحدة`,
};

export const common = {
  home: "الصفحة الرئيسية",
  homeAria: "الصفحة الرئيسية لـ Interviewify",
  skipToContent: "انتقل إلى المحتوى",
  mainNav: "التنقل الرئيسي",
  questionBank: "بنك الأسئلة",
  allTopics: "كل الموضوعات",
  dashboard: "لوحة التحكم",
  signedInAs: (name?: string) => `، مسجل الدخول باسم ${name ?? ""}`,
  signIn: "تسجيل الدخول",
  logOut: "تسجيل الخروج",
  toDark: "التبديل إلى الوضع الداكن",
  toLight: "التبديل إلى الوضع الفاتح",
  close: "إغلاق",
  confirm: "تأكيد",
  cancel: "إلغاء",
  selectOption: "اختر",
  loading: "جارٍ التحميل",
  retry: "حاول مرة أخرى",
  breadcrumb: "مسار التنقل",
  pagination: "صفحات النتائج",
  previousPage: "الصفحة السابقة",
  nextPage: "الصفحة التالية",
  of: "من",
  allLevels: "كل المستويات",
  filterByLevel: "التصفية حسب المستوى",
  topic: "الموضوع",
  module: "الوحدة",
  noAnswer: "لم تُضف إجابة بعد.",
  code: "كود",
};

export const errors = {
  generic: "حدث خطأ غير متوقع.",
  login: "تعذر تسجيل الدخول.",
  fetchCategories: "تعذر تحميل التصنيفات.",
  createCategory: "تعذر إنشاء التصنيف.",
  updateCategory: "تعذر تحديث التصنيف.",
  deleteCategory: "تعذر حذف التصنيف.",
  fetchModules: "تعذر تحميل الوحدات.",
  createModule: "تعذر إنشاء الوحدة.",
  updateModule: "تعذر تحديث الوحدة.",
  deleteModule: "تعذر حذف الوحدة.",
  fetchQuestions: "تعذر تحميل الأسئلة.",
  createQuestion: "تعذر إنشاء السؤال.",
  updateQuestion: "تعذر تحديث السؤال.",
  deleteQuestion: "تعذر حذف السؤال.",
  toggleStatus: "تعذر تغيير الحالة.",
  fetchUsers: "تعذر تحميل المستخدمين.",
  createUser: "تعذر إنشاء المستخدم.",
  updateUser: "تعذر تحديث المستخدم.",
  deleteUser: "تعذر حذف المستخدم.",
};
