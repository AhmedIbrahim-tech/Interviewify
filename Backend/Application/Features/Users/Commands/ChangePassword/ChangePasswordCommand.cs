using Application.Features.Users.DTOs.Requests;

namespace Application.Features.Users.Commands.ChangePassword;

public sealed record ChangePasswordCommand(int UserId, ChangePasswordRequest Body) : IRequest<GenericBaseResponse<bool>>;

public sealed class ChangePasswordCommandHandler(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IUnitOfWork unitOfWork) : IRequestHandler<ChangePasswordCommand, GenericBaseResponse<bool>>
{
    public async Task<GenericBaseResponse<bool>> Handle(ChangePasswordCommand request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user == null) return GenericBaseResponse<bool>.NotFound(Messages.UserNotFound);
        if (!passwordHasher.Verify(request.Body.CurrentPassword, user.PasswordHash))
            return GenericBaseResponse<bool>.ValidationFail([new ValidationError("currentPassword", Messages.WrongCurrentPassword)]);

        user.PasswordHash = passwordHasher.Hash(request.Body.NewPassword);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<bool>.Success(true, Messages.PasswordChanged);
    }
}

public sealed class ChangePasswordCommandValidator : AbstractValidator<ChangePasswordCommand>
{
    public ChangePasswordCommandValidator()
    {
        RuleFor(x => x.Body.CurrentPassword).NotEmpty().WithName(FieldNames.Arabic("CurrentPassword"));
        RuleFor(x => x.Body.NewPassword).NotEmpty().MinimumLength(6).WithName(FieldNames.Arabic("NewPassword"));
    }
}
