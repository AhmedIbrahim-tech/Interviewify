using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Commands.ReorderQuestionExamples;

public sealed record ReorderQuestionExamplesRequest(IReadOnlyList<int> ExampleIds);

public sealed record ReorderQuestionExamplesCommand(int QuestionId, IReadOnlyList<int> ExampleIds)
    : IRequest<GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>>;

public sealed class ReorderQuestionExamplesCommandHandler(
    IQuestionRepository questions,
    IUnitOfWork unitOfWork) : IRequestHandler<ReorderQuestionExamplesCommand, GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>> Handle(ReorderQuestionExamplesCommand request, CancellationToken cancellationToken)
    {
        var q = await questions.GetByIdForUpdateAsync(request.QuestionId, cancellationToken);
        if (q == null)
            return GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>.NotFound(Messages.QuestionNotFound);

        var orderMap = request.ExampleIds
            .Select((id, index) => (id, index))
            .ToDictionary(x => x.id, x => x.index + 1);

        if (orderMap.Count != q.Examples.Count || q.Examples.Any(e => !orderMap.ContainsKey(e.Id)))
            return GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>.ValidationFail([
                new ValidationError("exampleIds", Messages.InvalidValue)
            ]);

        foreach (var ex in q.Examples)
            ex.DisplayOrder = orderMap[ex.Id];

        await unitOfWork.SaveChangesAsync(cancellationToken);

        var ordered = q.Examples.OrderBy(e => e.DisplayOrder).ThenBy(e => e.Id).Select(e => e.ToResponse()).ToList();
        return GenericBaseResponse<IReadOnlyList<QuestionExampleResponse>>.Success(ordered, Messages.QuestionExamplesReordered);
    }
}

public sealed class ReorderQuestionExamplesCommandValidator : AbstractValidator<ReorderQuestionExamplesCommand>
{
    public ReorderQuestionExamplesCommandValidator()
    {
        RuleFor(x => x.QuestionId).GreaterThan(0);
        RuleFor(x => x.ExampleIds).NotNull().NotEmpty();
    }
}
