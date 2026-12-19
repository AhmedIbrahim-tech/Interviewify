using Application.Features.Questions.DTOs.Requests;

namespace Application.Features.Questions;

public sealed class QuestionExampleItemValidator : AbstractValidator<QuestionExampleItemRequest>
{
    public QuestionExampleItemValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(500).WithName(FieldNames.Arabic("Title"));
        RuleFor(x => x.Explanation).NotEmpty().MaximumLength(8000).WithName(FieldNames.Arabic("Explanation"));
        RuleFor(x => x.Code).MaximumLength(10000).When(x => x.Code != null).WithName(FieldNames.Arabic("Code"));
        RuleFor(x => x.Language).MaximumLength(40).When(x => x.Language != null).WithName(FieldNames.Arabic("Language"));
        RuleFor(x => x.Type).IsInEnum().WithName(FieldNames.Arabic("Type"));
        RuleFor(x => x.DisplayOrder).GreaterThanOrEqualTo(0).WithName(FieldNames.Arabic("DisplayOrder"));
    }
}
