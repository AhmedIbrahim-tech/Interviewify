using Application.Features.Lookups.DTOs.Responses;
using Domain.Enums;

namespace Application.Features.Lookups.Queries.GetStatusesLookup;

public sealed record GetStatusesLookupQuery : IRequest<GenericBaseResponse<IEnumerable<LookupResponse>>>;

public sealed class GetStatusesLookupQueryHandler : IRequestHandler<GetStatusesLookupQuery, GenericBaseResponse<IEnumerable<LookupResponse>>>
{
    public Task<GenericBaseResponse<IEnumerable<LookupResponse>>> Handle(GetStatusesLookupQuery request, CancellationToken cancellationToken)
    {
        var statuses = Enum.GetValues<UserStatus>().Select(s => new LookupResponse(s.ToString(), s.ToString()));
        return Task.FromResult(GenericBaseResponse<IEnumerable<LookupResponse>>.Success(statuses));
    }
}
