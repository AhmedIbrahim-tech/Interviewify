using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Mapping;

namespace Application.Features.Users.Queries.GetUserById;

public sealed record GetUserByIdQuery(int Id) : IRequest<GenericBaseResponse<UserResponse>>;

public sealed class GetUserByIdQueryHandler(IUserRepository userRepository)
    : IRequestHandler<GetUserByIdQuery, GenericBaseResponse<UserResponse>>
{
    public async Task<GenericBaseResponse<UserResponse>> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(request.Id, cancellationToken);
        return user == null
            ? GenericBaseResponse<UserResponse>.NotFound(Messages.UserNotFound)
            : GenericBaseResponse<UserResponse>.Success(UserMappings.ToResponse(user));
    }
}
