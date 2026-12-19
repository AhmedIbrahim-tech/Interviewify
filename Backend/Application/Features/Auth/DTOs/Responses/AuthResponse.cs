using Domain.Entities;
using Domain.Enums;

namespace Application.Features.Auth.DTOs.Responses;

public record AuthResponse(string AccessToken, string RefreshToken, DateTime AccessTokenExpiration, string UserName, string Role, string Email, string? ProfilePicture, int Id);
