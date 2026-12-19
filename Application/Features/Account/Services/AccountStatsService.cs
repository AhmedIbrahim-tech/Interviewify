using Application.Abstractions;
using Application.Common;
using Application.Features.Account.DTOs.Responses;

namespace Application.Features.Account.Services;

public sealed class AccountStatsService(
    ICategoryRepository categories,
    IQuestionRepository questions,
    IUserRepository users) : IAccountStatsService
{
    public async Task<ApiResult<StatsResponse>> GetAsync(bool includeUsers, CancellationToken cancellationToken = default)
    {
        var categoryCount = await categories.CountAsync(cancellationToken);
        var questionCount = (await questions.GetStatusCountsAsync(cancellationToken)).Total;
        var userCount = includeUsers ? (await users.GetSummaryAsync(cancellationToken)).Total : (int?)null;
        return ApiResult<StatsResponse>.Success(new StatsResponse(categoryCount, questionCount, userCount));
    }
}
