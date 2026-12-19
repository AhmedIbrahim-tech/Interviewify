using Application.Abstractions;
using Application.Common;
using Application.Features.Categories.DTOs.Requests;
using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Mapping;
using Application.Features.Categories.Queries;
using Application.Features.Users.Mapping;
using Domain.Entities;

namespace Application.Features.Categories.Services;

public sealed class CategoryService(ICategoryRepository repository, IUnitOfWork unitOfWork) : ICategoryService
{
    private static ApiResult<CategoryResponse> Missing() => ApiResult<CategoryResponse>.NotFound(Messages.CategoryNotFound);

    public async Task<ApiResult<IReadOnlyList<CategoryResponse>>> GetAllAsync(bool activeOnly = false, CancellationToken cancellationToken = default) =>
        ApiResult<IReadOnlyList<CategoryResponse>>.Success((await repository.GetAllAsync(activeOnly, cancellationToken)).Select(CategoryMappings.ToResponse).ToList());

    public async Task<ApiResult<PagedResult<CategoryResponse>>> GetPagedAsync(CategoryQuery query, CancellationToken cancellationToken = default)
    {
        var page = await repository.GetPagedAsync(query, cancellationToken);
        return ApiResult<PagedResult<CategoryResponse>>.Success(
            new PagedResult<CategoryResponse>(page.Items.Select(CategoryMappings.ToResponse).ToList(), page.TotalCount, page.PageIndex, page.PageSize));
    }

    public async Task<ApiResult<CategoryResponse>> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdAsync(id, cancellationToken);
        return entity == null ? Missing() : ApiResult<CategoryResponse>.Success(CategoryMappings.ToResponse(entity));
    }

    public async Task<ApiResult<CategoryResponse>> CreateAsync(CreateCategoryRequest dto, CancellationToken cancellationToken = default)
    {
        var entity = new Category { Name = dto.Name, Description = dto.Description, IsActive = dto.IsActive, DisplayOrder = dto.DisplayOrder };
        await repository.AddAsync(entity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<CategoryResponse>.Success(CategoryMappings.ToResponse(entity), Messages.CategoryCreated);
    }

    public async Task<ApiResult<CategoryResponse>> UpdateAsync(int id, UpdateCategoryRequest dto, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return Missing();
        if (Updates.IsStale(dto.Version, CategoryMappings.VersionOf(entity)))
            return ApiResult<CategoryResponse>.Failure(Messages.StaleData, ErrorCodes.StaleData);

        entity.Name = dto.Name;
        entity.Description = Updates.Optional(entity.Description, dto.Description);
        entity.IsActive = dto.IsActive ?? entity.IsActive;
        entity.DisplayOrder = dto.DisplayOrder ?? entity.DisplayOrder;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<CategoryResponse>.Success(CategoryMappings.ToResponse(entity), Messages.CategoryUpdated);
    }

    public async Task<ApiResult<CategoryResponse>> ToggleStatusAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return Missing();
        entity.IsActive = !entity.IsActive;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<CategoryResponse>.Success(CategoryMappings.ToResponse(entity), entity.IsActive ? Messages.CategoryShown : Messages.CategoryHidden);
    }

    public async Task<ApiResult<bool>> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return ApiResult<bool>.NotFound(Messages.CategoryNotFound);
        if (entity.SubCategories.Count > 0) return ApiResult<bool>.Conflict(Messages.CategoryHasModules);
        repository.Delete(entity);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<bool>.Success(true, Messages.CategoryDeleted);
    }
}
