using Application.Features.Users.DTOs.Responses;

namespace Application.Features.Users.Queries.GetUserSummary;

public sealed record GetUserSummaryQuery : IRequest<GenericBaseResponse<UserSummaryResponse>>;

public sealed class GetUserSummaryQueryHandler(IUserRepository userRepository)
    : IRequestHandler<GetUserSummaryQuery, GenericBaseResponse<UserSummaryResponse>>
{
    public async Task<GenericBaseResponse<UserSummaryResponse>> Handle(GetUserSummaryQuery request, CancellationToken cancellationToken) =>
        GenericBaseResponse<UserSummaryResponse>.Success(await userRepository.GetSummaryAsync(cancellationToken));
}
