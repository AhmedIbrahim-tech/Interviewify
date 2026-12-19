namespace Application.Common;

/// <summary>
/// User-facing API messages. Arabic is the only supported language; keeping every message here
/// lets a later localisation swap these constants for resource lookups without touching call sites.
/// </summary>
public static class Messages
{
    public const string InvalidCredentials = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    public const string AccountInactive = "هذا الحساب غير مفعّل.";
    public const string InvalidRefreshToken = "انتهت الجلسة أو لم تعد صالحة. سجّل الدخول من جديد.";
    public const string UserNotFound = "المستخدم غير موجود.";
    public const string CategoryNotFound = "التصنيف غير موجود.";
    public const string CategoryNotFoundAfterUpdate = "تعذر العثور على التصنيف بعد التحديث.";
    public const string CategoryHasModules = "لا يمكن حذف هذا التصنيف لأنه يحتوي على وحدات.";
    public const string QuestionNotFound = "السؤال غير موجود.";
    public const string QuestionNotFoundAfterUpdate = "تعذر العثور على السؤال بعد التحديث.";
    public const string ModuleNotFound = "الوحدة غير موجودة.";
    public const string EmailTaken = "يوجد مستخدم مسجل بهذا البريد الإلكتروني.";
    public const string EmailTakenByOther = "يوجد مستخدم آخر مسجل بهذا البريد الإلكتروني.";
    public const string WrongCurrentPassword = "كلمة المرور الحالية غير صحيحة.";
    public const string ValidationFailed = "تحقق من البيانات المدخلة.";
    public const string InvalidRole = "يجب أن يكون الدور Admin أو User.";
    public const string FilePathRequired = "مسار الملف مطلوب.";
    public const string ActionNotAllowed = "هذا الإجراء غير مسموح.";
    public const string UploadFailed = "تعذر رفع الملف. حاول مرة أخرى.";
    public const string UnexpectedError = "حدث خطأ غير متوقع. حاول مرة أخرى.";
}
