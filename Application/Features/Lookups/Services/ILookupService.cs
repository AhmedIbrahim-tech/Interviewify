using Application.Common;
using Application.Features.Lookups.DTOs.Responses;

namespace Application.Features.Lookups.Services;

public interface ILookupService
{
    Task<ApiResult<IEnumerable<LookupResponse>>> GetRolesAsync(CancellationToken cancellationToken = default);
    Task<ApiResult<IEnumerable<LookupResponse>>> GetCategoriesAsync(CancellationToken cancellationToken = default);
    Task<ApiResult<IEnumerable<LookupResponse>>> GetSubCategoriesAsync(int? categoryId = null, CancellationToken cancellationToken = default);
    Task<ApiResult<IEnumerable<LookupResponse>>> GetUsersAsync(CancellationToken cancellationToken = default);
    Task<ApiResult<IEnumerable<LookupResponse>>> GetStatusesAsync(CancellationToken cancellationToken = default);
}
