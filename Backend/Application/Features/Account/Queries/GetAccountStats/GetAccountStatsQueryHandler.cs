using Application.Features.Account.DTOs.Responses;

namespace Application.Features.Account.Queries.GetAccountStats;

public sealed class GetAccountStatsQueryHandler(
    ICategoryRepository categories,
    IQuestionRepository questions,
    IUserRepository users) : IRequestHandler<GetAccountStatsQuery, GenericBaseResponse<StatsResponse>>
{
    public async Task<GenericBaseResponse<StatsResponse>> Handle(GetAccountStatsQuery request, CancellationToken cancellationToken)
    {
        var categoryCount = await categories.CountAsync(cancellationToken);
        var questionCount = (await questions.GetStatusCountsAsync(cancellationToken)).Total;
        var userCount = request.IncludeUsers ? (await users.GetSummaryAsync(cancellationToken)).Total : (int?)null;
        return GenericBaseResponse<StatsResponse>.Success(new StatsResponse(categoryCount, questionCount, userCount));
    }
}
