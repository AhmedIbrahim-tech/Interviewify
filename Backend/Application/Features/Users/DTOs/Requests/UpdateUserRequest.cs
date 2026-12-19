using Domain.Enums;

namespace Application.Features.Users.DTOs.Requests;

public record UpdateUserRequest(string FullName, string Email, string? Role, string? ProfilePicture, string? Version = null);
