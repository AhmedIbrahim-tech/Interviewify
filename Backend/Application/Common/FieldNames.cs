namespace Application.Common;

/// <summary>Arabic field names used inside validation messages.</summary>
public static class FieldNames
{
    private static readonly Dictionary<string, string> Names = new()
    {
        ["Email"] = "البريد الإلكتروني",
        ["Password"] = "كلمة المرور",
        ["CurrentPassword"] = "كلمة المرور الحالية",
        ["NewPassword"] = "كلمة المرور الجديدة",
        ["RefreshToken"] = "رمز التحديث",
        ["Name"] = "الاسم",
        ["Description"] = "الوصف",
        ["FullName"] = "الاسم الكامل",
        ["Role"] = "الدور",
        ["Title"] = "العنوان بالإنجليزية",
        ["TitleAr"] = "العنوان",
        ["Answer"] = "الإجابة بالإنجليزية",
        ["AnswerAr"] = "الإجابة",
        ["CategoryId"] = "التصنيف",
        ["SubCategoryId"] = "الموضوع",
        ["Level"] = "المستوى",
        ["DisplayOrder"] = "ترتيب العرض",
        ["Explanation"] = "الشرح",
        ["Code"] = "الكود",
        ["Language"] = "لغة البرمجة",
        ["Type"] = "نوع المثال",
        ["Ids"] = "الأسئلة المحددة",
    };

    public static string Arabic(string member) => Names.GetValueOrDefault(member, member);
}
