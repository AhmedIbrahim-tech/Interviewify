using Application.Abstractions;
using Application.Common;
using Application.Features.SubCategories.DTOs.Requests;
using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Mapping;
using Application.Features.SubCategories.Queries;
using Application.Features.Users.Mapping;
using Domain.Entities;

namespace Application.Features.SubCategories.Services;

public sealed class SubCategoryService(ISubCategoryRepository repository, ICategoryRepository categories, IUnitOfWork unitOfWork) : ISubCategoryService
{
    private static ApiResult<SubCategoryResponse> Missing() => ApiResult<SubCategoryResponse>.NotFound(Messages.ModuleNotFound);

    public async Task<ApiResult<IReadOnlyList<SubCategoryResponse>>> GetAllAsync(CancellationToken cancellationToken = default) =>
        ApiResult<IReadOnlyList<SubCategoryResponse>>.Success((await repository.GetAllAsync(cancellationToken)).Select(SubCategoryMappings.ToResponse).ToList());

    public async Task<ApiResult<IReadOnlyList<SubCategoryResponse>>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default) =>
        ApiResult<IReadOnlyList<SubCategoryResponse>>.Success((await repository.GetByCategoryIdAsync(categoryId, cancellationToken)).Select(SubCategoryMappings.ToResponse).ToList());

    public async Task<ApiResult<PagedResult<SubCategoryResponse>>> GetPagedAsync(SubCategoryQuery query, CancellationToken cancellationToken = default)
    {
        var page = await repository.GetPagedAsync(query, cancellationToken);
        return ApiResult<PagedResult<SubCategoryResponse>>.Success(
            new PagedResult<SubCategoryResponse>(page.Items.Select(SubCategoryMappings.ToResponse).ToList(), page.TotalCount, page.PageIndex, page.PageSize));
    }

    public async Task<ApiResult<SubCategoryResponse>> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdAsync(id, cancellationToken);
        return entity == null ? Missing() : ApiResult<SubCategoryResponse>.Success(SubCategoryMappings.ToResponse(entity));
    }

    public async Task<ApiResult<SubCategoryResponse>> CreateAsync(CreateSubCategoryRequest dto, CancellationToken cancellationToken = default)
    {
        if (await categories.GetByIdAsync(dto.CategoryId, cancellationToken) == null)
            return ApiResult<SubCategoryResponse>.InvalidField("categoryId", Messages.CategoryNotFound);

        var entity = new SubCategory { Name = dto.Name, CategoryId = dto.CategoryId, DisplayOrder = dto.DisplayOrder };
        await repository.AddAsync(entity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<SubCategoryResponse>.Success(SubCategoryMappings.ToResponse(entity), Messages.ModuleCreated);
    }

    public async Task<ApiResult<SubCategoryResponse>> UpdateAsync(int id, UpdateSubCategoryRequest dto, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return Missing();
        if (Updates.IsStale(dto.Version, SubCategoryMappings.VersionOf(entity)))
            return ApiResult<SubCategoryResponse>.Failure(Messages.StaleData, ErrorCodes.StaleData);

        entity.Name = dto.Name;
        entity.DisplayOrder = dto.DisplayOrder ?? entity.DisplayOrder;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<SubCategoryResponse>.Success(SubCategoryMappings.ToResponse(entity), Messages.ModuleUpdated);
    }

    public async Task<ApiResult<bool>> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return ApiResult<bool>.NotFound(Messages.ModuleNotFound);
        if (await repository.HasQuestionsAsync(id, cancellationToken)) return ApiResult<bool>.Conflict(Messages.ModuleHasQuestions);
        repository.Delete(entity);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<bool>.Success(true, Messages.ModuleDeleted);
    }
}
