using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Mapping;

namespace Application.Features.Users.Queries.GetPagedUsers;

public sealed record GetPagedUsersQuery(UserQuery Query) : IRequest<GenericBaseResponse<PagedResult<UserResponse>>>;

public sealed class GetPagedUsersQueryHandler(IUserRepository userRepository)
    : IRequestHandler<GetPagedUsersQuery, GenericBaseResponse<PagedResult<UserResponse>>>
{
    public async Task<GenericBaseResponse<PagedResult<UserResponse>>> Handle(GetPagedUsersQuery request, CancellationToken cancellationToken)
    {
        var page = await userRepository.GetPagedAsync(request.Query, cancellationToken);
        return GenericBaseResponse<PagedResult<UserResponse>>.Success(
            new PagedResult<UserResponse>(page.Items.Select(UserMappings.ToResponse).ToList(), page.TotalCount, page.PageIndex, page.PageSize));
    }
}
