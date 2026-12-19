using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Mapping;

namespace Application.Features.SubCategories.Queries.GetPagedSubCategories;

public sealed record GetPagedSubCategoriesQuery(SubCategoryQuery Query) : IRequest<GenericBaseResponse<PagedResult<SubCategoryResponse>>>;

public sealed class GetPagedSubCategoriesQueryHandler(ISubCategoryRepository repository)
    : IRequestHandler<GetPagedSubCategoriesQuery, GenericBaseResponse<PagedResult<SubCategoryResponse>>>
{
    public async Task<GenericBaseResponse<PagedResult<SubCategoryResponse>>> Handle(GetPagedSubCategoriesQuery request, CancellationToken cancellationToken)
    {
        var page = await repository.GetPagedAsync(request.Query, cancellationToken);
        return GenericBaseResponse<PagedResult<SubCategoryResponse>>.Success(
            new PagedResult<SubCategoryResponse>(page.Items.Select(SubCategoryMappings.ToResponse).ToList(), page.TotalCount, page.PageIndex, page.PageSize));
    }
}
