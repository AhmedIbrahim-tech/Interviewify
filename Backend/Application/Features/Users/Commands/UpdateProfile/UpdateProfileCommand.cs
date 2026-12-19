using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Mapping;

namespace Application.Features.Users.Commands.UpdateProfile;

public sealed record UpdateProfileCommand(int UserId, UpdateProfileRequest Body) : IRequest<GenericBaseResponse<UserResponse>>;

public sealed class UpdateProfileCommandHandler(
    IUserRepository userRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<UpdateProfileCommand, GenericBaseResponse<UserResponse>>
{
    public async Task<GenericBaseResponse<UserResponse>> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user == null) return GenericBaseResponse<UserResponse>.NotFound(Messages.UserNotFound);
        if (Updates.IsStale(request.Body.Version, UserMappings.VersionOf(user)))
            return GenericBaseResponse<UserResponse>.Fail(Messages.StaleData, HttpStatusCode.Conflict, code: ErrorCodes.StaleData);

        var existing = await userRepository.GetByEmailAsync(request.Body.Email, cancellationToken);
        if (existing != null && existing.Id != request.UserId)
            return GenericBaseResponse<UserResponse>.Conflict(Messages.EmailTaken);

        user.FullName = request.Body.FullName;
        user.Email = request.Body.Email;
        user.ProfilePicture = Updates.Optional(user.ProfilePicture, request.Body.ProfilePicture);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<UserResponse>.Success(UserMappings.ToResponse(user), Messages.ProfileUpdated);
    }
}

public sealed class UpdateProfileCommandValidator : AbstractValidator<UpdateProfileCommand>
{
    public UpdateProfileCommandValidator()
    {
        RuleFor(x => x.Body.FullName).NotEmpty().MaximumLength(200).WithName(FieldNames.Arabic("FullName"));
        RuleFor(x => x.Body.Email).NotEmpty().EmailAddress().MaximumLength(256).WithName(FieldNames.Arabic("Email"));
    }
}
