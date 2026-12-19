using Application.Common;
using Application.Features.Auth.DTOs.Requests;
using Application.Features.Auth.DTOs.Responses;

namespace Application.Features.Auth.Services;

public interface IAuthService
{
    Task<ApiResult<AuthResponse>> LoginAsync(LoginRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<AuthResponse>> RefreshTokenAsync(string refreshToken, CancellationToken cancellationToken = default);
    Task<ApiResult<bool>> LogoutAsync(string refreshToken, CancellationToken cancellationToken = default);
}
