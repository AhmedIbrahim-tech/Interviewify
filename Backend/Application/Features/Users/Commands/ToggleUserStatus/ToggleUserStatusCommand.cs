using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Mapping;
using Domain.Enums;

namespace Application.Features.Users.Commands.ToggleUserStatus;

public sealed record ToggleUserStatusCommand(int Id) : IRequest<GenericBaseResponse<UserResponse>>;

public sealed class ToggleUserStatusCommandHandler(
    IUserRepository userRepository,
    IRefreshTokenRepository refreshTokenRepository,
    ICurrentUserService currentUser,
    IUnitOfWork unitOfWork) : IRequestHandler<ToggleUserStatusCommand, GenericBaseResponse<UserResponse>>
{
    public async Task<GenericBaseResponse<UserResponse>> Handle(ToggleUserStatusCommand request, CancellationToken cancellationToken)
    {
        if (request.Id == currentUser.GetUserId())
            return GenericBaseResponse<UserResponse>.Conflict(Messages.CannotSuspendSelf);

        var user = await userRepository.GetByIdAsync(request.Id, cancellationToken);
        if (user == null) return GenericBaseResponse<UserResponse>.NotFound(Messages.UserNotFound);

        user.Status = user.Status == UserStatus.Active ? UserStatus.Inactive : UserStatus.Active;
        if (user.Status == UserStatus.Inactive)
            await refreshTokenRepository.RevokeActiveByUserIdAsync(user.Id, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<UserResponse>.Success(
            UserMappings.ToResponse(user),
            user.Status == UserStatus.Active ? Messages.UserActivated : Messages.UserSuspended);
    }
}
