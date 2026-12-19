using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Validators;

namespace Application.Features.Questions.Commands.BulkDeleteQuestions;

public sealed record BulkDeleteQuestionsCommand(int[] Ids) : IRequest<GenericBaseResponse<BulkOperationResponse>>;

public sealed class BulkDeleteQuestionsCommandHandler(IQuestionRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<BulkDeleteQuestionsCommand, GenericBaseResponse<BulkOperationResponse>>
{
    public Task<GenericBaseResponse<BulkOperationResponse>> Handle(BulkDeleteQuestionsCommand request, CancellationToken cancellationToken) =>
        BulkQuestionExecution.RunAsync(repository, unitOfWork, request.Ids,
            ids => repository.DeleteManyAsync(ids, cancellationToken), cancellationToken);
}

public sealed class BulkDeleteQuestionsCommandValidator : AbstractValidator<BulkDeleteQuestionsCommand>
{
    public BulkDeleteQuestionsCommandValidator()
    {
        RuleFor(x => x.Ids).BulkIds();
    }
}
