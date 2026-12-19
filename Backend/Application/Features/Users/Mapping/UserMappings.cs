using Application.Common;
using Application.Features.Users.DTOs.Responses;
using Domain.Entities;

namespace Application.Features.Users.Mapping;

public static class UserMappings
{
    public static string VersionOf(User u) => Updates.Version(u.FullName, u.Email, u.Role, u.Status, u.ProfilePicture);

    public static UserResponse ToResponse(this User u) =>
        new(u.Id, u.FullName, u.Email, u.Role.ToString(), u.Status.ToString(), u.ProfilePicture, VersionOf(u));
}
