using Domain.Enums;

namespace Application.Features.Users.DTOs.Requests;

public record CreateUserRequest(string FullName, string Email, string Password, string Role, string? ProfilePicture);
