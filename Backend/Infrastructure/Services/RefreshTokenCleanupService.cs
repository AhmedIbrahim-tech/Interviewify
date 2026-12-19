using Application.Abstractions;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.Services;

public sealed class RefreshTokenCleanupService(
    ApplicationDbContext context,
    IOptions<RefreshTokenCleanupOptions> options,
    ILogger<RefreshTokenCleanupService> logger) : IRefreshTokenCleanupService
{
    private static readonly SemaphoreSlim OverlapLock = new(1, 1);

    public async Task<int> CleanupAsync(CancellationToken cancellationToken = default)
    {
        if (!await OverlapLock.WaitAsync(0, cancellationToken))
        {
            logger.LogWarning("Refresh token cleanup skipped because a previous execution is still running.");
            return 0;
        }

        try
        {
            var settings = options.Value;
            var batchSize = Math.Max(1, settings.BatchSize);
            var retentionDays = Math.Max(0, settings.RevokedRetentionDays);
            var utcNow = DateTime.UtcNow;
            var revokedCutoff = utcNow.AddDays(-retentionDays);
            var totalDeleted = 0;

            while (!cancellationToken.IsCancellationRequested)
            {
                var ids = await context.RefreshTokens
                    .Where(rt => rt.ExpirationDate <= utcNow && (!rt.IsRevoked || rt.ExpirationDate <= revokedCutoff))
                    .OrderBy(rt => rt.Id)
                    .Take(batchSize)
                    .Select(rt => rt.Id)
                    .ToListAsync(cancellationToken);

                if (ids.Count == 0) break;

                var deleted = await context.RefreshTokens
                    .Where(rt => ids.Contains(rt.Id))
                    .ExecuteDeleteAsync(cancellationToken);

                totalDeleted += deleted;
                if (ids.Count < batchSize) break;
            }

            logger.LogInformation("Refresh token cleanup completed. Deleted {DeletedCount} expired/retained tokens.", totalDeleted);
            return totalDeleted;
        }
        finally
        {
            OverlapLock.Release();
        }
    }
}
