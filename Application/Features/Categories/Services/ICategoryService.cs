using Application.Common;
using Application.Features.Categories.DTOs.Requests;
using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Queries;

namespace Application.Features.Categories.Services;

public interface ICategoryService
{
    Task<ApiResult<IReadOnlyList<CategoryResponse>>> GetAllAsync(bool activeOnly = false, CancellationToken cancellationToken = default);
    Task<ApiResult<PagedResult<CategoryResponse>>> GetPagedAsync(CategoryQuery query, CancellationToken cancellationToken = default);
    Task<ApiResult<CategoryResponse>> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<ApiResult<CategoryResponse>> CreateAsync(CreateCategoryRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<CategoryResponse>> UpdateAsync(int id, UpdateCategoryRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<CategoryResponse>> ToggleStatusAsync(int id, CancellationToken cancellationToken = default);
    Task<ApiResult<bool>> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
