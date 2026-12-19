using Application.Features.Questions.DTOs.Requests;
using FluentValidation;

namespace Application.Features.Questions.Validators;

public sealed class UpdateQuestionValidator : AbstractValidator<UpdateQuestionRequest>
{
    public UpdateQuestionValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(2000);
        RuleFor(x => x.TitleAr).MaximumLength(2000).When(x => x.TitleAr != null);
        RuleFor(x => x.Answer).MaximumLength(10000).When(x => x.Answer != null);
        RuleFor(x => x.AnswerAr).MaximumLength(10000).When(x => x.AnswerAr != null);
        RuleFor(x => x.CategoryId).GreaterThan(0).When(x => x.CategoryId != null);
        RuleFor(x => x.SubCategoryId).GreaterThan(0).When(x => x.SubCategoryId != null);
        RuleFor(x => x.Level).IsInEnum();
    }
}
