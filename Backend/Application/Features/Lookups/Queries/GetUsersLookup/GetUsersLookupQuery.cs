using Application.Features.Lookups.DTOs.Responses;

namespace Application.Features.Lookups.Queries.GetUsersLookup;

public sealed record GetUsersLookupQuery : IRequest<GenericBaseResponse<IEnumerable<LookupResponse>>>;

public sealed class GetUsersLookupQueryHandler(IUserRepository userRepository)
    : IRequestHandler<GetUsersLookupQuery, GenericBaseResponse<IEnumerable<LookupResponse>>>
{
    public async Task<GenericBaseResponse<IEnumerable<LookupResponse>>> Handle(GetUsersLookupQuery request, CancellationToken cancellationToken)
    {
        var users = await userRepository.GetAllAsync(cancellationToken);
        return GenericBaseResponse<IEnumerable<LookupResponse>>.Success(users.Select(u => new LookupResponse(u.Id, u.FullName)));
    }
}
