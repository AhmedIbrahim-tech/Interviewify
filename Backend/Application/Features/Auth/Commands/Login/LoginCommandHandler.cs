using Application.Features.Auth.DTOs.Responses;
using Domain.Entities;
using Domain.Enums;

namespace Application.Features.Auth.Commands.Login;

public sealed class LoginCommandHandler(
    IUserRepository userRepository,
    IRefreshTokenRepository refreshTokenRepository,
    IPasswordHasher passwordHasher,
    ITokenService tokenService,
    IUnitOfWork unitOfWork) : IRequestHandler<LoginCommand, GenericBaseResponse<AuthResponse>>
{
    public async Task<GenericBaseResponse<AuthResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (user == null || !passwordHasher.Verify(request.Password, user.PasswordHash))
            return GenericBaseResponse<AuthResponse>.Unauthorized(Messages.InvalidCredentials);
        if (user.Status != UserStatus.Active)
            return GenericBaseResponse<AuthResponse>.Forbidden(Messages.AccountInactive);

        var accessToken = tokenService.GenerateAccessToken(user.Id, user.Email, user.FullName, user.Role.ToString());
        var (refreshTokenValue, refreshExpiration) = tokenService.GenerateRefreshToken();
        await refreshTokenRepository.AddAsync(new Domain.Entities.RefreshToken
        {
            Token = refreshTokenValue,
            ExpirationDate = refreshExpiration,
            UserId = user.Id,
        }, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return GenericBaseResponse<AuthResponse>.Success(new AuthResponse(
            accessToken,
            refreshTokenValue,
            tokenService.GetAccessTokenExpirationUtc(),
            user.FullName,
            user.Role.ToString(),
            user.Email,
            user.ProfilePicture,
            user.Id));
    }
}
