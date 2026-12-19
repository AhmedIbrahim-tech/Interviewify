using Application.Abstractions;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace API.Tests;

public sealed class RefreshTokenCleanupTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    [Fact]
    public async Task Cleanup_deletes_expired_and_retained_revoked_tokens_in_batches_while_preserving_active_and_recent_revoked()
    {
        var now = DateTime.UtcNow;
        var userId = await api.WithDbAsync(db => db.Users.Select(u => u.Id).FirstAsync());

        string activeTok = $"active-{Guid.NewGuid():N}";
        string recentRevokedUnexpiredTok = $"rev-unexp-{Guid.NewGuid():N}";
        string recentRevokedExpiredTok = $"rev-recent-exp-{Guid.NewGuid():N}";
        string oldRevokedExpiredTok1 = $"rev-old-1-{Guid.NewGuid():N}";
        string oldRevokedExpiredTok2 = $"rev-old-2-{Guid.NewGuid():N}";
        string expiredUnrevokedTok = $"exp-unrev-{Guid.NewGuid():N}";

        await api.WithDbAsync(async db =>
        {
            db.RefreshTokens.AddRange(
                new RefreshToken { UserId = userId, Token = activeTok, ExpirationDate = now.AddDays(3), IsRevoked = false },
                new RefreshToken { UserId = userId, Token = recentRevokedUnexpiredTok, ExpirationDate = now.AddDays(2), IsRevoked = true },
                new RefreshToken { UserId = userId, Token = recentRevokedExpiredTok, ExpirationDate = now.AddDays(-2), IsRevoked = true },
                new RefreshToken { UserId = userId, Token = oldRevokedExpiredTok1, ExpirationDate = now.AddDays(-10), IsRevoked = true },
                new RefreshToken { UserId = userId, Token = oldRevokedExpiredTok2, ExpirationDate = now.AddDays(-15), IsRevoked = true },
                new RefreshToken { UserId = userId, Token = expiredUnrevokedTok, ExpirationDate = now.AddMinutes(-5), IsRevoked = false });
            await db.SaveChangesAsync();
            return true;
        });

        using var scope = api.Services.CreateScope();
        var cleanup = scope.ServiceProvider.GetRequiredService<IRefreshTokenCleanupService>();
        var deleted = await cleanup.CleanupAsync();
        Assert.True(deleted >= 3);

        // Idempotent second run
        var secondRun = await cleanup.CleanupAsync();
        Assert.Equal(0, secondRun);

        await api.WithDbAsync(async db =>
        {
            Assert.True(await db.RefreshTokens.AnyAsync(rt => rt.Token == activeTok));
            Assert.True(await db.RefreshTokens.AnyAsync(rt => rt.Token == recentRevokedUnexpiredTok));
            Assert.True(await db.RefreshTokens.AnyAsync(rt => rt.Token == recentRevokedExpiredTok));
            Assert.False(await db.RefreshTokens.AnyAsync(rt => rt.Token == oldRevokedExpiredTok1));
            Assert.False(await db.RefreshTokens.AnyAsync(rt => rt.Token == oldRevokedExpiredTok2));
            Assert.False(await db.RefreshTokens.AnyAsync(rt => rt.Token == expiredUnrevokedTok));
            return true;
        });
    }
}
