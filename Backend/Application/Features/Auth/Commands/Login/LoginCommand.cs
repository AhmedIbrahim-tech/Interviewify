using Application.Features.Auth.DTOs.Responses;

namespace Application.Features.Auth.Commands.Login;

public sealed record LoginCommand(string Email, string Password) : IRequest<GenericBaseResponse<AuthResponse>>;
