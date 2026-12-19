namespace Application.Features.Auth.Commands.Logout;

public sealed class LogoutCommandHandler(
    IRefreshTokenRepository refreshTokenRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<LogoutCommand, GenericBaseResponse<bool>>
{
    public async Task<GenericBaseResponse<bool>> Handle(LogoutCommand request, CancellationToken cancellationToken)
    {
        var tokenEntity = await refreshTokenRepository.GetByTokenAsync(request.RefreshToken, cancellationToken);
        if (tokenEntity != null && !tokenEntity.IsRevoked)
        {
            tokenEntity.IsRevoked = true;
            refreshTokenRepository.Update(tokenEntity);
            await unitOfWork.SaveChangesAsync(cancellationToken);
        }
        return GenericBaseResponse<bool>.Success(true, Messages.LoggedOut);
    }
}
