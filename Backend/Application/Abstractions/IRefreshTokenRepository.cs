using Domain.Entities;

namespace Application.Abstractions;

public interface IRefreshTokenRepository
{
    Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken cancellationToken = default);
    Task AddAsync(RefreshToken entity, CancellationToken cancellationToken = default);
    void Update(RefreshToken entity);
    Task RevokeActiveByUserIdAsync(int userId, CancellationToken cancellationToken = default);
}
