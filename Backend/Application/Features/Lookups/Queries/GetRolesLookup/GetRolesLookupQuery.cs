using Application.Features.Lookups.DTOs.Responses;
using Domain.Enums;

namespace Application.Features.Lookups.Queries.GetRolesLookup;

public sealed record GetRolesLookupQuery : IRequest<GenericBaseResponse<IEnumerable<LookupResponse>>>;

public sealed class GetRolesLookupQueryHandler : IRequestHandler<GetRolesLookupQuery, GenericBaseResponse<IEnumerable<LookupResponse>>>
{
    public Task<GenericBaseResponse<IEnumerable<LookupResponse>>> Handle(GetRolesLookupQuery request, CancellationToken cancellationToken)
    {
        var roles = Enum.GetValues<Role>().Select(r => new LookupResponse(r.ToString(), r.ToString()));
        return Task.FromResult(GenericBaseResponse<IEnumerable<LookupResponse>>.Success(roles));
    }
}
