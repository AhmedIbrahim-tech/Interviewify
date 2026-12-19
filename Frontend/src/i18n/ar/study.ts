/** Arabic copy for study, practice and review. */
import type { Rating } from "@/shared/utils/progress";

export const ratingLabels: Record<Rating, string> = { known: "عرفتها", unsure: "متردد", missed: "لم أعرفها" };

export const practice = {
  title: "جلسة تدريب",
  exit: "إنهاء الجلسة",
  position: (i: number, n: number) => `السؤال ${i} من ${n}`,
  think: "أجب بصوت مسموع أولًا، ثم اكشف الإجابة.",
  reveal: "أظهر الإجابة",
  rate: "كيف كانت إجابتك؟",
  keys: "اختصارات: المسافة للكشف، ثم 1 أو 2 أو 3 للتقييم.",
  skip: "تخطَّ السؤال",
  loading: "جارٍ تجهيز الجلسة",
  loadFailed: "تعذر تجهيز الجلسة.",
  emptyTitle: "لا توجد أسئلة في هذه الجلسة",
  emptyReview: "ليس لديك أسئلة تحتاج مراجعة الآن.",
  emptyText: "اختر تصنيفًا أو موضوعًا لتتدرّب عليه.",
  pickTopic: "اختر موضوعًا",
  doneTitle: "انتهت الجلسة",
  doneText: (n: number) => `الأسئلة التي قيّمتها في هذه الجلسة: ${n}.`,
  skipped: "تخطيتها",
  repeat: (count: string) => `أعد التدريب على ${count} لم تتقنها`,
  restart: "ابدأ من جديد",
  toReview: "افتح مراجعتي",
  details: "افتح صفحة السؤال",
};

export const study = {
  practiseModule: "تدرّب على هذا الموضوع",
  practiseTopic: "تدرّب على هذا الموضوع",
  openAll: "افتح كل الإجابات",
  closeAll: "أغلق كل الإجابات",
  openQuestion: "صفحة السؤال",
  addToReview: "أضف إلى مراجعتي",
  inReview: "في مراجعتي، أزلها",
  resume: "أكمل من حيث توقفت",
};

export const review = {
  nav: "مراجعتي",
  title: "مراجعتي",
  intro: "الأسئلة التي قيّمتها «متردد» أو «لم أعرفها». التقدم محفوظ في هذا المتصفح فقط.",
  practise: (count: string) => `تدرّب على ${count}`,
  remove: "أتقنتها",
  emptyTitle: "لا شيء للمراجعة",
  emptyText: "ابدأ جلسة تدريب، وستظهر هنا الأسئلة التي تحتاج إلى مراجعة.",
  practiseAll: "تدرّب على كل الأسئلة",
  loadFailed: "تعذر تحميل أسئلة المراجعة.",
};
