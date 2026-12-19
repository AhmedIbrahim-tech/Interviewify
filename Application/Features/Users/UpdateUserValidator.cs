using Application.Common;
using FluentValidation;

namespace Application.Features.Users;

public class UpdateUserValidator : AbstractValidator<UpdateUserDto>
{
    public UpdateUserValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Role).NotEmpty().Must(r => r == "Admin" || r == "User").WithMessage(Messages.InvalidRole);
    }
}
