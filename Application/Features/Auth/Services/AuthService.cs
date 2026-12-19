using Application.Abstractions;
using Application.Common;
using Application.Features.Auth.DTOs.Requests;
using Application.Features.Auth.DTOs.Responses;
using Domain.Entities;
using Domain.Enums;

namespace Application.Features.Auth.Services;

public sealed class AuthService(
    IUserRepository userRepository,
    IRefreshTokenRepository refreshTokenRepository,
    IPasswordHasher passwordHasher,
    ITokenService tokenService,
    IUnitOfWork unitOfWork) : IAuthService
{
    public async Task<ApiResult<AuthResponse>> LoginAsync(LoginRequest dto, CancellationToken cancellationToken = default)
    {
        var user = await userRepository.GetByEmailAsync(dto.Email, cancellationToken);
        if (user == null || !passwordHasher.Verify(dto.Password, user.PasswordHash))
            return ApiResult<AuthResponse>.Failure(Messages.InvalidCredentials, ErrorCodes.Unauthorized);
        if (user.Status != UserStatus.Active)
            return ApiResult<AuthResponse>.Failure(Messages.AccountInactive, ErrorCodes.Forbidden);

        var accessToken = tokenService.GenerateAccessToken(user.Id, user.Email, user.FullName, user.Role.ToString());
        var (refreshTokenValue, refreshExpiration) = tokenService.GenerateRefreshToken();
        var refreshTokenEntity = new RefreshToken
        {
            Token = refreshTokenValue,
            ExpirationDate = refreshExpiration,
            UserId = user.Id
        };
        await refreshTokenRepository.AddAsync(refreshTokenEntity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return ApiResult<AuthResponse>.Success(new AuthResponse(
            accessToken,
            refreshTokenValue,
            tokenService.GetAccessTokenExpirationUtc(),
            user.FullName,
            user.Role.ToString(),
            user.Email,
            user.ProfilePicture,
            user.Id));
    }

    public async Task<ApiResult<AuthResponse>> RefreshTokenAsync(string refreshToken, CancellationToken cancellationToken = default)
    {
        var tokenEntity = await refreshTokenRepository.GetByTokenAsync(refreshToken, cancellationToken);
        if (tokenEntity == null || tokenEntity.IsRevoked || tokenEntity.ExpirationDate < DateTime.UtcNow)
            return ApiResult<AuthResponse>.Failure(Messages.InvalidRefreshToken, ErrorCodes.Unauthorized);

        var user = await userRepository.GetByIdAsync(tokenEntity.UserId, cancellationToken);
        if (user == null)
            return ApiResult<AuthResponse>.Failure(Messages.UserNotFound, ErrorCodes.Unauthorized);
        if (user.Status != UserStatus.Active)
            return ApiResult<AuthResponse>.Failure(Messages.AccountInactive, ErrorCodes.Forbidden);

        var accessToken = tokenService.GenerateAccessToken(user.Id, user.Email, user.FullName, user.Role.ToString());
        tokenEntity.IsRevoked = true;
        refreshTokenRepository.Update(tokenEntity);
        var (newRefreshValue, newRefreshExpiration) = tokenService.GenerateRefreshToken();
        var newRefreshEntity = new RefreshToken
        {
            Token = newRefreshValue,
            ExpirationDate = newRefreshExpiration,
            UserId = user.Id
        };
        await refreshTokenRepository.AddAsync(newRefreshEntity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return ApiResult<AuthResponse>.Success(new AuthResponse(
            accessToken,
            newRefreshValue,
            tokenService.GetAccessTokenExpirationUtc(),
            user.FullName,
            user.Role.ToString(),
            user.Email,
            user.ProfilePicture,
            user.Id));
    }

    public async Task<ApiResult<bool>> LogoutAsync(string refreshToken, CancellationToken cancellationToken = default)
    {
        var tokenEntity = await refreshTokenRepository.GetByTokenAsync(refreshToken, cancellationToken);
        if (tokenEntity != null && !tokenEntity.IsRevoked)
        {
            tokenEntity.IsRevoked = true;
            refreshTokenRepository.Update(tokenEntity);
            await unitOfWork.SaveChangesAsync(cancellationToken);
        }
        return ApiResult<bool>.Success(true);
    }
}
