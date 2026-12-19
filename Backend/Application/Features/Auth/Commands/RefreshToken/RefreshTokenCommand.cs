using Application.Features.Auth.DTOs.Responses;

namespace Application.Features.Auth.Commands.RefreshToken;

public sealed record RefreshTokenCommand(string RefreshToken) : IRequest<GenericBaseResponse<AuthResponse>>;
