using Application.Abstractions;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public sealed class RefreshTokenRepository(ApplicationDbContext context) : IRefreshTokenRepository
{
    public async Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken cancellationToken = default) =>
        await context.RefreshTokens.Include(rt => rt.User).FirstOrDefaultAsync(rt => rt.Token == token, cancellationToken);

    public async Task AddAsync(RefreshToken entity, CancellationToken cancellationToken = default) =>
        await context.RefreshTokens.AddAsync(entity, cancellationToken);

    public void Update(RefreshToken entity) => context.RefreshTokens.Update(entity);

    public async Task RevokeActiveByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        var active = await context.RefreshTokens
            .Where(rt => rt.UserId == userId && !rt.IsRevoked)
            .ToListAsync(cancellationToken);
        foreach (var rt in active) rt.IsRevoked = true;
    }
}
