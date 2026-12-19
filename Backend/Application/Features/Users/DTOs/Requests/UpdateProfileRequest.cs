namespace Application.Features.Users.DTOs.Requests;

public record UpdateProfileRequest(string FullName, string Email, string? ProfilePicture, string? Version = null);
