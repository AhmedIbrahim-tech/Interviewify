using Application.Common;
using Application.Features.Account.DTOs.Responses;

namespace Application.Features.Account.Services;

public interface IAccountStatsService
{
    /// <summary>The user count is only filled in for callers allowed to see it.</summary>
    Task<ApiResult<StatsResponse>> GetAsync(bool includeUsers, CancellationToken cancellationToken = default);
}
