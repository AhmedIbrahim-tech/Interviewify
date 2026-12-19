using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Mapping;
using Domain.Entities;
using Domain.Enums;

namespace Application.Features.Users.Commands.CreateUser;

public sealed record CreateUserCommand(
    string FullName,
    string Email,
    string Password,
    string Role = "User",
    string? ProfilePicture = null) : IRequest<GenericBaseResponse<UserResponse>>;

public sealed class CreateUserCommandHandler(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IUnitOfWork unitOfWork) : IRequestHandler<CreateUserCommand, GenericBaseResponse<UserResponse>>
{
    public async Task<GenericBaseResponse<UserResponse>> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        if (await userRepository.GetByEmailAsync(request.Email, cancellationToken) != null)
            return GenericBaseResponse<UserResponse>.Conflict(Messages.EmailTaken);

        var user = new User
        {
            FullName = request.FullName,
            Email = request.Email,
            PasswordHash = passwordHasher.Hash(request.Password),
            Role = Enum.Parse<Role>(request.Role),
            Status = UserStatus.Active,
            ProfilePicture = request.ProfilePicture,
        };
        await userRepository.AddAsync(user, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<UserResponse>.Created(UserMappings.ToResponse(user), Messages.UserCreated);
    }
}

public sealed class CreateUserCommandValidator : AbstractValidator<CreateUserCommand>
{
    public CreateUserCommandValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Password).NotEmpty().MinimumLength(6);
        RuleFor(x => x.Role).NotEmpty().Must(r => r == "Admin" || r == "User").WithMessage(Messages.InvalidRole);
    }
}
