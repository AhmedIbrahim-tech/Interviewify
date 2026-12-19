using Application.Features.Lookups.DTOs.Responses;

namespace Application.Features.Lookups.Queries.GetCategoriesLookup;

public sealed record GetCategoriesLookupQuery : IRequest<GenericBaseResponse<IEnumerable<LookupResponse>>>;

public sealed class GetCategoriesLookupQueryHandler(ICategoryRepository categoryRepository)
    : IRequestHandler<GetCategoriesLookupQuery, GenericBaseResponse<IEnumerable<LookupResponse>>>
{
    public async Task<GenericBaseResponse<IEnumerable<LookupResponse>>> Handle(GetCategoriesLookupQuery request, CancellationToken cancellationToken)
    {
        var categories = await categoryRepository.GetAllAsync(activeOnly: false, cancellationToken);
        return GenericBaseResponse<IEnumerable<LookupResponse>>.Success(categories.Select(c => new LookupResponse(c.Id, c.Name)));
    }
}
