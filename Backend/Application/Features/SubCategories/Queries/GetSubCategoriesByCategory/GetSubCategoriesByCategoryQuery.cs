using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Mapping;

namespace Application.Features.SubCategories.Queries.GetSubCategoriesByCategory;

public sealed record GetSubCategoriesByCategoryQuery(int CategoryId) : IRequest<GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>>;

public sealed class GetSubCategoriesByCategoryQueryHandler(ISubCategoryRepository repository)
    : IRequestHandler<GetSubCategoriesByCategoryQuery, GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>> Handle(GetSubCategoriesByCategoryQuery request, CancellationToken cancellationToken)
    {
        var list = (await repository.GetByCategoryIdAsync(request.CategoryId, cancellationToken)).Select(SubCategoryMappings.ToResponse).ToList();
        return GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>.Success(list);
    }
}
