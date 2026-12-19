using Application.Features.Categories.DTOs.Requests;
using FluentValidation;

namespace Application.Features.Categories.Validators;

public sealed class UpdateCategoryValidator : AbstractValidator<UpdateCategoryRequest>
{
    public UpdateCategoryValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Description).MaximumLength(2000).When(x => x.Description != null && x.Description.Length > 0);
    }
}
