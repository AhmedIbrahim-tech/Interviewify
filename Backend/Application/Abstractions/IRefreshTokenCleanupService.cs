namespace Application.Abstractions;

public interface IRefreshTokenCleanupService
{
    Task<int> CleanupAsync(CancellationToken cancellationToken = default);
}
