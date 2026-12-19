using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Queries.GetPagedQuestions;

public sealed record GetPagedQuestionsQuery(QuestionQuery Query) : IRequest<GenericBaseResponse<PagedResult<QuestionListItemResponse>>>;

public sealed class GetPagedQuestionsQueryHandler(IQuestionRepository repository)
    : IRequestHandler<GetPagedQuestionsQuery, GenericBaseResponse<PagedResult<QuestionListItemResponse>>>
{
    public async Task<GenericBaseResponse<PagedResult<QuestionListItemResponse>>> Handle(GetPagedQuestionsQuery request, CancellationToken cancellationToken)
    {
        var page = await repository.GetPagedAsync(request.Query, cancellationToken);
        var list = page.Items.Select(e => QuestionMappings.ToListItem(e, request.Query.IncludeAnswers)).ToList();
        return GenericBaseResponse<PagedResult<QuestionListItemResponse>>.Success(
            new PagedResult<QuestionListItemResponse>(list, page.TotalCount, page.PageIndex, page.PageSize));
    }
}
