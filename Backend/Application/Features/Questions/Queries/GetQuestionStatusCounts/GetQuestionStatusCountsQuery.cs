using Application.Features.Questions.DTOs.Responses;

namespace Application.Features.Questions.Queries.GetQuestionStatusCounts;

public sealed record GetQuestionStatusCountsQuery : IRequest<GenericBaseResponse<QuestionStatusCountsResponse>>;

public sealed class GetQuestionStatusCountsQueryHandler(IQuestionRepository repository)
    : IRequestHandler<GetQuestionStatusCountsQuery, GenericBaseResponse<QuestionStatusCountsResponse>>
{
    public async Task<GenericBaseResponse<QuestionStatusCountsResponse>> Handle(GetQuestionStatusCountsQuery request, CancellationToken cancellationToken) =>
        GenericBaseResponse<QuestionStatusCountsResponse>.Success(await repository.GetStatusCountsAsync(cancellationToken));
}
