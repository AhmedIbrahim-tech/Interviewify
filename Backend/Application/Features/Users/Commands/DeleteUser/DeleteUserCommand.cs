namespace Application.Features.Users.Commands.DeleteUser;

public sealed record DeleteUserCommand(int Id) : IRequest<GenericBaseResponse<bool>>;

public sealed class DeleteUserCommandHandler(
    IUserRepository userRepository,
    ICurrentUserService currentUser,
    IUnitOfWork unitOfWork) : IRequestHandler<DeleteUserCommand, GenericBaseResponse<bool>>
{
    public async Task<GenericBaseResponse<bool>> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        if (request.Id == currentUser.GetUserId())
            return GenericBaseResponse<bool>.Conflict(Messages.CannotDeleteSelf);

        var user = await userRepository.GetByIdAsync(request.Id, cancellationToken);
        if (user == null) return GenericBaseResponse<bool>.NotFound(Messages.UserNotFound);

        userRepository.Delete(user);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<bool>.Success(true, Messages.UserDeleted);
    }
}
