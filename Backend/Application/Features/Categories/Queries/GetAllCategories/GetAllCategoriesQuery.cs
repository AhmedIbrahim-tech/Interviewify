using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Mapping;

namespace Application.Features.Categories.Queries.GetAllCategories;

public sealed record GetAllCategoriesQuery(bool ActiveOnly = false) : IRequest<GenericBaseResponse<IReadOnlyList<CategoryResponse>>>;

public sealed class GetAllCategoriesQueryHandler(ICategoryRepository repository)
    : IRequestHandler<GetAllCategoriesQuery, GenericBaseResponse<IReadOnlyList<CategoryResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<CategoryResponse>>> Handle(GetAllCategoriesQuery request, CancellationToken cancellationToken)
    {
        var list = (await repository.GetAllAsync(request.ActiveOnly, cancellationToken)).Select(CategoryMappings.ToResponse).ToList();
        return GenericBaseResponse<IReadOnlyList<CategoryResponse>>.Success(list);
    }
}
