using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Mapping;

namespace Application.Features.SubCategories.Queries.GetAllSubCategories;

public sealed record GetAllSubCategoriesQuery : IRequest<GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>>;

public sealed class GetAllSubCategoriesQueryHandler(ISubCategoryRepository repository)
    : IRequestHandler<GetAllSubCategoriesQuery, GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>> Handle(GetAllSubCategoriesQuery request, CancellationToken cancellationToken)
    {
        var list = (await repository.GetAllAsync(cancellationToken)).Select(SubCategoryMappings.ToResponse).ToList();
        return GenericBaseResponse<IReadOnlyList<SubCategoryResponse>>.Success(list);
    }
}
