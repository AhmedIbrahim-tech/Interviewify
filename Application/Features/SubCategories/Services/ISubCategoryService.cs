using Application.Common;
using Application.Features.SubCategories.DTOs.Requests;
using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Queries;

namespace Application.Features.SubCategories.Services;

public interface ISubCategoryService
{
    Task<ApiResult<IReadOnlyList<SubCategoryResponse>>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<ApiResult<IReadOnlyList<SubCategoryResponse>>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default);
    Task<ApiResult<PagedResult<SubCategoryResponse>>> GetPagedAsync(SubCategoryQuery query, CancellationToken cancellationToken = default);
    Task<ApiResult<SubCategoryResponse>> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<ApiResult<SubCategoryResponse>> CreateAsync(CreateSubCategoryRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<SubCategoryResponse>> UpdateAsync(int id, UpdateSubCategoryRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<bool>> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
