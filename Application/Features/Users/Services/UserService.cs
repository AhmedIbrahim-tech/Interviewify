using Application.Abstractions;
using Application.Common;
using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Mapping;
using Application.Features.Users.Queries;
using Domain.Entities;
using Domain.Enums;

namespace Application.Features.Users.Services;

public sealed class UserService(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    ICurrentUserService currentUser,
    IUnitOfWork unitOfWork) : IUserService
{
    private static ApiResult<UserResponse> Missing() => ApiResult<UserResponse>.NotFound(Messages.UserNotFound);

    public async Task<ApiResult<PagedResult<UserResponse>>> GetPagedAsync(UserQuery query, CancellationToken cancellationToken = default)
    {
        var page = await userRepository.GetPagedAsync(query, cancellationToken);
        return ApiResult<PagedResult<UserResponse>>.Success(
            new PagedResult<UserResponse>(page.Items.Select(UserMappings.ToResponse).ToList(), page.TotalCount, page.PageIndex, page.PageSize));
    }

    public async Task<ApiResult<UserSummaryResponse>> GetSummaryAsync(CancellationToken cancellationToken = default) =>
        ApiResult<UserSummaryResponse>.Success(await userRepository.GetSummaryAsync(cancellationToken));

    public async Task<ApiResult<UserResponse>> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var user = await userRepository.GetByIdAsync(id, cancellationToken);
        return user == null ? Missing() : ApiResult<UserResponse>.Success(UserMappings.ToResponse(user));
    }

    public async Task<ApiResult<UserResponse>> CreateUserAsync(CreateUserRequest dto, CancellationToken cancellationToken = default)
    {
        if (await userRepository.GetByEmailAsync(dto.Email, cancellationToken) != null)
            return ApiResult<UserResponse>.Conflict(Messages.EmailTaken);

        var user = new User
        {
            FullName = dto.FullName,
            Email = dto.Email,
            PasswordHash = passwordHasher.Hash(dto.Password),
            Role = Enum.Parse<Role>(dto.Role),
            Status = UserStatus.Active,
            ProfilePicture = dto.ProfilePicture
        };
        await userRepository.AddAsync(user, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<UserResponse>.Success(UserMappings.ToResponse(user), Messages.UserCreated);
    }

    public Task<ApiResult<UserResponse>> UpdateUserAsync(int id, UpdateUserRequest dto, CancellationToken cancellationToken = default) =>
        SaveAsync(id, dto.FullName, dto.Email, dto.Role, dto.ProfilePicture, dto.Version, Messages.UserUpdated, cancellationToken);

    /// <summary>The signed-in user's own details. It cannot touch role or status.</summary>
    public Task<ApiResult<UserResponse>> UpdateProfileAsync(int id, UpdateProfileRequest dto, CancellationToken cancellationToken = default) =>
        SaveAsync(id, dto.FullName, dto.Email, null, dto.ProfilePicture, dto.Version, Messages.ProfileUpdated, cancellationToken);

    public async Task<ApiResult<bool>> ChangePasswordAsync(int id, ChangePasswordRequest dto, CancellationToken cancellationToken = default)
    {
        var user = await userRepository.GetByIdAsync(id, cancellationToken);
        if (user == null) return ApiResult<bool>.NotFound(Messages.UserNotFound);
        if (!passwordHasher.Verify(dto.CurrentPassword, user.PasswordHash))
            return ApiResult<bool>.InvalidField("currentPassword", Messages.WrongCurrentPassword);
        user.PasswordHash = passwordHasher.Hash(dto.NewPassword);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<bool>.Success(true, Messages.PasswordChanged);
    }

    public async Task<ApiResult<bool>> DeleteUserAsync(int id, CancellationToken cancellationToken = default)
    {
        if (id == currentUser.GetUserId()) return ApiResult<bool>.Conflict(Messages.CannotDeleteSelf);
        var user = await userRepository.GetByIdAsync(id, cancellationToken);
        if (user == null) return ApiResult<bool>.NotFound(Messages.UserNotFound);
        userRepository.Delete(user);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<bool>.Success(true, Messages.UserDeleted);
    }

    public async Task<ApiResult<UserResponse>> ToggleStatusAsync(int id, CancellationToken cancellationToken = default)
    {
        if (id == currentUser.GetUserId()) return ApiResult<UserResponse>.Conflict(Messages.CannotSuspendSelf);
        var user = await userRepository.GetByIdAsync(id, cancellationToken);
        if (user == null) return Missing();
        user.Status = user.Status == UserStatus.Active ? UserStatus.Inactive : UserStatus.Active;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<UserResponse>.Success(UserMappings.ToResponse(user), user.Status == UserStatus.Active ? Messages.UserActivated : Messages.UserSuspended);
    }

    private async Task<ApiResult<UserResponse>> SaveAsync(int id, string fullName, string email, string? role, string? picture,
        string? version, string message, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(id, cancellationToken);
        if (user == null) return Missing();
        if (Updates.IsStale(version, UserMappings.VersionOf(user)))
            return ApiResult<UserResponse>.Failure(Messages.StaleData, ErrorCodes.StaleData);
        var existing = await userRepository.GetByEmailAsync(email, cancellationToken);
        if (existing != null && existing.Id != id) return ApiResult<UserResponse>.Conflict(Messages.EmailTaken);

        var newRole = role is null ? user.Role : Enum.Parse<Role>(role);
        if (id == currentUser.GetUserId() && user.Role == Role.Admin && newRole != Role.Admin)
            return ApiResult<UserResponse>.Conflict(Messages.CannotDemoteSelf);

        user.FullName = fullName;
        user.Email = email;
        user.Role = newRole;
        user.ProfilePicture = Updates.Optional(user.ProfilePicture, picture);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<UserResponse>.Success(UserMappings.ToResponse(user), message);
    }
}
