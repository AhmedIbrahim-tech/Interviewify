namespace Application.Common;

/// <summary>
/// User-facing API messages. Arabic is the only supported language; keeping every message here
/// lets a later localisation swap these constants for resource lookups without touching call sites.
/// </summary>
public static class Messages
{
    // Sign-in and access
    public const string InvalidCredentials = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    public const string AccountInactive = "هذا الحساب موقوف. تواصل مع مسؤول النظام.";
    public const string InvalidRefreshToken = "انتهت صلاحية جلستك، يرجى تسجيل الدخول مرة أخرى.";
    public const string SignInRequired = "يرجى تسجيل الدخول للمتابعة.";
    public const string NotAllowed = "ليس لديك صلاحية لتنفيذ هذه العملية.";

    // Missing records
    public const string UserNotFound = "لم يتم العثور على المستخدم المطلوب.";
    public const string CategoryNotFound = "لم يتم العثور على التصنيف المطلوب.";
    public const string QuestionNotFound = "لم يتم العثور على السؤال المطلوب.";
    public const string QuestionExampleNotFound = "لم يتم العثور على المثال التطبيقي المطلوب.";
    public const string ModuleNotFound = "لم يتم العثور على الموضوع المطلوب.";
    public const string ResourceNotFound = "العنوان المطلوب غير موجود.";

    // Conflicts
    public const string CategoryHasModules = "لا يمكن حذف هذا التصنيف لأنه يحتوي على موضوعات. احذف موضوعاته أولًا.";
    public const string ModuleHasQuestions = "لا يمكن حذف هذا الموضوع لأنه يحتوي على أسئلة. انقل الأسئلة أو احذفها أولًا.";
    public const string EmailTaken = "يوجد مستخدم مسجل بهذا البريد الإلكتروني.";
    public const string CannotDeleteSelf = "لا يمكنك حذف حسابك الذي تستخدمه الآن.";
    public const string CannotSuspendSelf = "لا يمكنك إيقاف حسابك الذي تستخدمه الآن.";
    public const string CannotDemoteSelf = "لا يمكنك إزالة صلاحية Admin من حسابك.";
    public const string StaleData = "تم تعديل هذا السجل بعد أن فتحته. أعد تحميله ثم أعد تعديلك.";
    public const string SaveConflict = "تعذر الحفظ لتعارضه مع بيانات أخرى. أعد تحميل الصفحة ثم حاول مرة أخرى.";

    // Input
    public const string ValidationFailed = "تحقق من البيانات المدخلة.";
    public const string InvalidValue = "قيمة غير صالحة.";
    public const string InvalidRole = "يجب أن يكون الدور Admin أو User.";
    public const string WrongCurrentPassword = "كلمة المرور الحالية غير صحيحة.";
    public const string ModuleNotInCategory = "الموضوع المختار لا يتبع هذا التصنيف.";

    // Bulk actions
    public const string SelectionMissing = "بعض الأسئلة المحددة لم تعد موجودة، ولم يتغير أي سؤال. ألغِ التحديد وأعد الاختيار.";
    public const string SelectionTooLarge = "عدد الأسئلة يتجاوز الحد المسموح به (5000). ضيّق عوامل التصفية ثم أعد المحاولة.";
    public const string SelectionSpansCategories = "الأسئلة المحددة لا تتبع تصنيف هذا الموضوع. غيّر التصنيف والموضوع معًا.";
    public const string BulkCompleted = "تم تنفيذ العملية على الأسئلة المحددة.";

    // Files
    public const string FileRequired = "اختر ملفًا لرفعه.";
    public const string FileTooLarge = "حجم الملف يتجاوز الحد المسموح به (2 ميجابايت).";
    public const string FileTypeNotAllowed = "نوع الملف غير مدعوم. ارفع صورة بصيغة JPG أو PNG أو GIF أو WebP.";
    public const string InvalidFilePath = "مسار الملف غير صالح.";

    // Server
    public const string MethodNotAllowed = "هذه العملية غير مدعومة على هذا العنوان.";
    public const string UnsupportedMediaType = "صيغة البيانات المرسلة غير مدعومة.";
    public const string TooManyRequests = "محاولات كثيرة خلال وقت قصير. انتظر دقيقة ثم حاول مرة أخرى.";
    public const string UnexpectedError = "حدث خطأ غير متوقع. حاول مرة أخرى.";

    // Success
    public const string QuestionCreated = "تمت إضافة السؤال بنجاح.";
    public const string QuestionUpdated = "تم تحديث بيانات السؤال بنجاح.";
    public const string QuestionPublished = "تم نشر السؤال بنجاح.";
    public const string QuestionUnpublished = "تم تحويل السؤال إلى مسودة.";
    public const string QuestionDeleted = "تم حذف السؤال.";
    public const string QuestionExampleCreated = "تمت إضافة المثال التطبيقي بنجاح.";
    public const string QuestionExampleUpdated = "تم تحديث المثال التطبيقي بنجاح.";
    public const string QuestionExampleDeleted = "تم حذف المثال التطبيقي.";
    public const string QuestionExamplesReordered = "تم تحديث ترتيب الأمثلة التطبيقية بنجاح.";
    public const string CategoryCreated = "تمت إضافة التصنيف بنجاح.";
    public const string CategoryUpdated = "تم تحديث التصنيف بنجاح.";
    public const string CategoryShown = "أصبح التصنيف ظاهرًا للقراء.";
    public const string CategoryHidden = "تم إخفاء التصنيف.";
    public const string CategoryDeleted = "تم حذف التصنيف.";
    public const string ModuleCreated = "تمت إضافة الموضوع بنجاح.";
    public const string ModuleUpdated = "تم تحديث الموضوع بنجاح.";
    public const string ModuleDeleted = "تم حذف الموضوع.";
    public const string UserCreated = "تمت إضافة المستخدم بنجاح.";
    public const string UserUpdated = "تم تحديث بيانات المستخدم بنجاح.";
    public const string UserActivated = "تم تفعيل الحساب.";
    public const string UserSuspended = "تم إيقاف الحساب.";
    public const string UserDeleted = "تم حذف المستخدم.";
    public const string ProfileUpdated = "تم حفظ بيانات حسابك.";
    public const string PasswordChanged = "تم تغيير كلمة المرور بنجاح.";
    public const string LoggedOut = "تم تسجيل الخروج.";
    public const string FileUploaded = "تم رفع الملف بنجاح.";
    public const string FileDeleted = "تم حذف الملف.";
}
