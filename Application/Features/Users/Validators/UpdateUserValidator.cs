using Application.Common;
using Application.Features.Users.DTOs.Requests;
using FluentValidation;

namespace Application.Features.Users.Validators;

public sealed class UpdateUserValidator : AbstractValidator<UpdateUserRequest>
{
    public UpdateUserValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Role).Must(r => r == "Admin" || r == "User").WithMessage(Messages.InvalidRole).When(x => x.Role != null);
    }
}
