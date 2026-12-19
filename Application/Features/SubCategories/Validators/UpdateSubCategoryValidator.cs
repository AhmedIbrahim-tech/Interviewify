using Application.Features.SubCategories.DTOs.Requests;
using FluentValidation;

namespace Application.Features.SubCategories.Validators;

public sealed class UpdateSubCategoryValidator : AbstractValidator<UpdateSubCategoryRequest>
{
    public UpdateSubCategoryValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
    }
}
