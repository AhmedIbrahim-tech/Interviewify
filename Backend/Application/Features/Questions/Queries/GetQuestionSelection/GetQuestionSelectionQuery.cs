using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Validators;

namespace Application.Features.Questions.Queries.GetQuestionSelection;

/// <summary>Every question matching the list's filters, so "select all results" can name them.</summary>
public sealed record GetQuestionSelectionQuery(QuestionQuery Query) : IRequest<GenericBaseResponse<IReadOnlyList<QuestionSelectionItemResponse>>>;

public sealed class GetQuestionSelectionQueryHandler(IQuestionRepository repository)
    : IRequestHandler<GetQuestionSelectionQuery, GenericBaseResponse<IReadOnlyList<QuestionSelectionItemResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<QuestionSelectionItemResponse>>> Handle(GetQuestionSelectionQuery request, CancellationToken cancellationToken)
    {
        var items = await repository.GetSelectionAsync(request.Query, BulkIdsRule.MaxIds + 1, cancellationToken);
        return items.Count > BulkIdsRule.MaxIds
            ? GenericBaseResponse<IReadOnlyList<QuestionSelectionItemResponse>>.Fail(Messages.SelectionTooLarge, code: ErrorCodes.ValidationFailed)
            : GenericBaseResponse<IReadOnlyList<QuestionSelectionItemResponse>>.Success(items);
    }
}
