using Application.Features.Account.DTOs.Responses;

namespace Application.Features.Account.Queries.GetAccountStats;

public sealed record GetAccountStatsQuery(bool IncludeUsers) : IRequest<GenericBaseResponse<StatsResponse>>;
