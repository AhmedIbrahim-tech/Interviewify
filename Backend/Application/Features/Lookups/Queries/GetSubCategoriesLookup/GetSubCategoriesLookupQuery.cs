using Application.Features.Lookups.DTOs.Responses;

namespace Application.Features.Lookups.Queries.GetSubCategoriesLookup;

public sealed record GetSubCategoriesLookupQuery(int? CategoryId) : IRequest<GenericBaseResponse<IEnumerable<LookupResponse>>>;

public sealed class GetSubCategoriesLookupQueryHandler(ISubCategoryRepository subCategoryRepository)
    : IRequestHandler<GetSubCategoriesLookupQuery, GenericBaseResponse<IEnumerable<LookupResponse>>>
{
    public async Task<GenericBaseResponse<IEnumerable<LookupResponse>>> Handle(GetSubCategoriesLookupQuery request, CancellationToken cancellationToken)
    {
        var list = request.CategoryId.HasValue
            ? await subCategoryRepository.GetByCategoryIdAsync(request.CategoryId.Value, cancellationToken)
            : await subCategoryRepository.GetAllAsync(cancellationToken);
        return GenericBaseResponse<IEnumerable<LookupResponse>>.Success(list.Select(s => new LookupResponse(s.Id, s.Name)));
    }
}
