using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Queries.GetQuestionExamples;

public sealed record GetQuestionExamplesQuery(int QuestionId, bool IncludeDrafts) : IRequest<GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>>;

public sealed class GetQuestionExamplesQueryHandler(IQuestionRepository repository)
    : IRequestHandler<GetQuestionExamplesQuery, GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>> Handle(GetQuestionExamplesQuery request, CancellationToken cancellationToken)
    {
        var q = await repository.GetByIdAsync(request.QuestionId, cancellationToken);
        if (q == null || (!request.IncludeDrafts && (!q.IsActive || q.Category is { IsActive: false })))
            return GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>.NotFound(Messages.QuestionNotFound);

        var items = q.Examples
            .OrderBy(e => e.DisplayOrder)
            .ThenBy(e => e.Id)
            .Select(e => e.ToResponse())
            .ToList();
        return GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>.Success(items);
    }
}
