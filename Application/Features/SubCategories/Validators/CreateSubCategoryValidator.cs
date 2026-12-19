using Application.Features.SubCategories.DTOs.Requests;
using FluentValidation;

namespace Application.Features.SubCategories.Validators;

public sealed class CreateSubCategoryValidator : AbstractValidator<CreateSubCategoryRequest>
{
    public CreateSubCategoryValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.CategoryId).GreaterThan(0);
    }
}
