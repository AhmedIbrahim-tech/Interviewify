using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Mapping;
using Domain.Enums;

namespace Application.Features.Users.Commands.UpdateUser;

public sealed record UpdateUserCommand(int Id, UpdateUserRequest Body) : IRequest<GenericBaseResponse<UserResponse>>;

public sealed class UpdateUserCommandHandler(
    IUserRepository userRepository,
    ICurrentUserService currentUser,
    IUnitOfWork unitOfWork) : IRequestHandler<UpdateUserCommand, GenericBaseResponse<UserResponse>>
{
    public async Task<GenericBaseResponse<UserResponse>> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(request.Id, cancellationToken);
        if (user == null) return GenericBaseResponse<UserResponse>.NotFound(Messages.UserNotFound);
        if (Updates.IsStale(request.Body.Version, UserMappings.VersionOf(user)))
            return GenericBaseResponse<UserResponse>.Fail(Messages.StaleData, HttpStatusCode.Conflict, code: ErrorCodes.StaleData);

        var existing = await userRepository.GetByEmailAsync(request.Body.Email, cancellationToken);
        if (existing != null && existing.Id != request.Id)
            return GenericBaseResponse<UserResponse>.Conflict(Messages.EmailTaken);

        var newRole = request.Body.Role is null ? user.Role : Enum.Parse<Role>(request.Body.Role);
        if (request.Id == currentUser.GetUserId() && user.Role == Role.Admin && newRole != Role.Admin)
            return GenericBaseResponse<UserResponse>.Conflict(Messages.CannotDemoteSelf);

        user.FullName = request.Body.FullName;
        user.Email = request.Body.Email;
        user.Role = newRole;
        user.ProfilePicture = Updates.Optional(user.ProfilePicture, request.Body.ProfilePicture);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<UserResponse>.Success(UserMappings.ToResponse(user), Messages.UserUpdated);
    }
}

public sealed class UpdateUserCommandValidator : AbstractValidator<UpdateUserCommand>
{
    public UpdateUserCommandValidator()
    {
        RuleFor(x => x.Body.FullName).NotEmpty().MaximumLength(200).WithName(FieldNames.Arabic("FullName"));
        RuleFor(x => x.Body.Email).NotEmpty().EmailAddress().MaximumLength(256).WithName(FieldNames.Arabic("Email"));
        RuleFor(x => x.Body.Role).Must(r => r == "Admin" || r == "User").WithMessage(Messages.InvalidRole)
            .When(x => x.Body.Role != null).WithName(FieldNames.Arabic("Role"));
    }
}
