using Application.Features.Auth.DTOs.Responses;
using Domain.Entities;
using Domain.Enums;

namespace Application.Features.Auth.Commands.RefreshToken;

public sealed class RefreshTokenCommandHandler(
    IUserRepository userRepository,
    IRefreshTokenRepository refreshTokenRepository,
    ITokenService tokenService,
    IUnitOfWork unitOfWork) : IRequestHandler<RefreshTokenCommand, GenericBaseResponse<AuthResponse>>
{
    public async Task<GenericBaseResponse<AuthResponse>> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        var tokenEntity = await refreshTokenRepository.GetByTokenAsync(request.RefreshToken, cancellationToken);
        if (tokenEntity == null || tokenEntity.IsRevoked || tokenEntity.ExpirationDate < DateTime.UtcNow)
            return GenericBaseResponse<AuthResponse>.Unauthorized(Messages.InvalidRefreshToken);

        var user = await userRepository.GetByIdAsync(tokenEntity.UserId, cancellationToken);
        if (user == null)
            return GenericBaseResponse<AuthResponse>.Unauthorized(Messages.UserNotFound);
        if (user.Status != UserStatus.Active)
            return GenericBaseResponse<AuthResponse>.Forbidden(Messages.AccountInactive);

        var accessToken = tokenService.GenerateAccessToken(user.Id, user.Email, user.FullName, user.Role.ToString());
        tokenEntity.IsRevoked = true;
        refreshTokenRepository.Update(tokenEntity);
        var (newRefreshValue, newRefreshExpiration) = tokenService.GenerateRefreshToken();
        await refreshTokenRepository.AddAsync(new Domain.Entities.RefreshToken
        {
            Token = newRefreshValue,
            ExpirationDate = newRefreshExpiration,
            UserId = user.Id,
        }, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return GenericBaseResponse<AuthResponse>.Success(new AuthResponse(
            accessToken,
            newRefreshValue,
            tokenService.GetAccessTokenExpirationUtc(),
            user.FullName,
            user.Role.ToString(),
            user.Email,
            user.ProfilePicture,
            user.Id));
    }
}
