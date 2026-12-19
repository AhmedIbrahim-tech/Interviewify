using Application.Features.Questions.DTOs.Requests;

namespace Application.Features.Questions.Validators;

public sealed class QuestionReferenceItemValidator : AbstractValidator<QuestionReferenceItemRequest>
{
    public QuestionReferenceItemValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(300).WithName("عنوان المرجع");
        RuleFor(x => x.Url)
            .NotEmpty()
            .MaximumLength(1000)
            .Must(BeSafeHttpUrl)
            .WithMessage("يجب أن يكون رابط المرجع عنوان HTTP أو HTTPS صالحًا.")
            .WithName("رابط المرجع");
        RuleFor(x => x.DisplayOrder).GreaterThanOrEqualTo(0);
    }

    private static bool BeSafeHttpUrl(string? url) =>
        Uri.TryCreate(url?.Trim(), UriKind.Absolute, out var uri)
        && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}
