using Application.Common;
using Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace Application.Features.Users.Queries;

public sealed class UserQuery : PageQuery
{
    [EnumDataType(typeof(Role))]
    public Role? Role { get; init; }

    [EnumDataType(typeof(UserStatus))]
    public UserStatus? Status { get; init; }

    [EnumDataType(typeof(UserSort))]
    public UserSort SortBy { get; init; } = UserSort.Name;
}
