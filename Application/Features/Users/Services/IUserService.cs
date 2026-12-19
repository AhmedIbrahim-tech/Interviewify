using Application.Common;
using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Queries;

namespace Application.Features.Users.Services;

public interface IUserService
{
    Task<ApiResult<PagedResult<UserResponse>>> GetPagedAsync(UserQuery query, CancellationToken cancellationToken = default);
    Task<ApiResult<UserSummaryResponse>> GetSummaryAsync(CancellationToken cancellationToken = default);
    Task<ApiResult<UserResponse>> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<ApiResult<UserResponse>> CreateUserAsync(CreateUserRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<UserResponse>> UpdateUserAsync(int id, UpdateUserRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<UserResponse>> UpdateProfileAsync(int id, UpdateProfileRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<bool>> ChangePasswordAsync(int id, ChangePasswordRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<bool>> DeleteUserAsync(int id, CancellationToken cancellationToken = default);
    Task<ApiResult<UserResponse>> ToggleStatusAsync(int id, CancellationToken cancellationToken = default);
}
