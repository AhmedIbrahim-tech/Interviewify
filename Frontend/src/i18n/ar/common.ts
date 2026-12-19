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
  copyCode: "نسخ الكود",
  copied: "تم النسخ",
  copyFailed: "تعذر النسخ، حاول مجددًا",
  draft: "مسودة",
};

export const errors = {
  generic: "حدث خطأ غير متوقع.",
  login: "تعذر تسجيل الدخول.",
  network: "تعذر الاتصال بالخادم. تحقق من اتصالك ثم حاول مرة أخرى.",
  timeout: "استغرق الطلب وقتًا أطول من المتوقع. حاول مرة أخرى.",
  server: "حدث خطأ في الخادم. حاول مرة أخرى بعد قليل.",
  unauthorized: "يرجى تسجيل الدخول للمتابعة.",
  forbidden: "ليس لديك صلاحية لتنفيذ هذه العملية.",
  notFound: "العنوان المطلوب غير موجود.",
  conflict: "تعذر الحفظ لتعارضه مع بيانات أخرى. أعد تحميل الصفحة ثم حاول مرة أخرى.",
  tooLarge: "حجم الملف يتجاوز الحد المسموح به (2 ميجابايت).",
  unsupported: "صيغة البيانات المرسلة غير مدعومة.",
  sessionExpired: "انتهت صلاحية جلستك، يرجى تسجيل الدخول مرة أخرى.",
};
