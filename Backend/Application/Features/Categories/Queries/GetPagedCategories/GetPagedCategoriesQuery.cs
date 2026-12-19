using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Mapping;

namespace Application.Features.Categories.Queries.GetPagedCategories;

public sealed record GetPagedCategoriesQuery(CategoryQuery Query) : IRequest<GenericBaseResponse<PagedResult<CategoryResponse>>>;

public sealed class GetPagedCategoriesQueryHandler(ICategoryRepository repository)
    : IRequestHandler<GetPagedCategoriesQuery, GenericBaseResponse<PagedResult<CategoryResponse>>>
{
    public async Task<GenericBaseResponse<PagedResult<CategoryResponse>>> Handle(GetPagedCategoriesQuery request, CancellationToken cancellationToken)
    {
        var page = await repository.GetPagedAsync(request.Query, cancellationToken);
        return GenericBaseResponse<PagedResult<CategoryResponse>>.Success(
            new PagedResult<CategoryResponse>(page.Items.Select(CategoryMappings.ToResponse).ToList(), page.TotalCount, page.PageIndex, page.PageSize));
    }
}
