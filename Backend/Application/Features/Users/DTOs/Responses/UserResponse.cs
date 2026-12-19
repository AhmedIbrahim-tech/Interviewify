using Domain.Enums;

namespace Application.Features.Users.DTOs.Responses;

public record UserResponse(int Id, string FullName, string Email, string Role, string Status, string? ProfilePicture, string? Version = null);
