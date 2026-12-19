using Application.Abstractions;
using Application.Common;
using Application.Features.Lookups.DTOs.Responses;
using Domain.Enums;

namespace Application.Features.Lookups.Services;

public sealed class LookupService(ICategoryRepository categoryRepository, ISubCategoryRepository subCategoryRepository, IUserRepository userRepository) : ILookupService
{
    public async Task<ApiResult<IEnumerable<LookupResponse>>> GetRolesAsync(CancellationToken cancellationToken = default)
    {
        var roles = Enum.GetValues<Role>()
            .Select(r => new LookupResponse(r.ToString(), r.ToString()));
        
        return await Task.FromResult(ApiResult<IEnumerable<LookupResponse>>.Success(roles));
    }

    public async Task<ApiResult<IEnumerable<LookupResponse>>> GetStatusesAsync(CancellationToken cancellationToken = default)
    {
        var statuses = Enum.GetValues<UserStatus>()
            .Select(s => new LookupResponse(s.ToString(), s.ToString()));
        
        return await Task.FromResult(ApiResult<IEnumerable<LookupResponse>>.Success(statuses));
    }

    public async Task<ApiResult<IEnumerable<LookupResponse>>> GetCategoriesAsync(CancellationToken cancellationToken = default)
    {
        var categories = await categoryRepository.GetAllAsync(activeOnly: false, cancellationToken);
        var result = categories.Select(c => new LookupResponse(c.Id, c.Name));
        
        return ApiResult<IEnumerable<LookupResponse>>.Success(result);
    }

    public async Task<ApiResult<IEnumerable<LookupResponse>>> GetSubCategoriesAsync(int? categoryId = null, CancellationToken cancellationToken = default)
    {
        var list = categoryId.HasValue
            ? await subCategoryRepository.GetByCategoryIdAsync(categoryId.Value, cancellationToken)
            : await subCategoryRepository.GetAllAsync(cancellationToken);

        var result = list.Select(s => new LookupResponse(s.Id, s.Name));
        return ApiResult<IEnumerable<LookupResponse>>.Success(result);
    }

    public async Task<ApiResult<IEnumerable<LookupResponse>>> GetUsersAsync(CancellationToken cancellationToken = default)
    {
        var users = await userRepository.GetAllAsync(cancellationToken);
        var result = users.Select(u => new LookupResponse(u.Id, u.FullName));
        
        return ApiResult<IEnumerable<LookupResponse>>.Success(result);
    }
}
