using Domain.Entities;

namespace Application.Features.Auth.DTOs.Requests;

public record RefreshTokenRequest(string RefreshToken);
