using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Validators;
using Domain.Enums;

namespace Application.Features.Questions.Commands.BulkChangeQuestionLevel;

public sealed record BulkChangeQuestionLevelCommand(int[] Ids, QuestionLevel? Level) : IRequest<GenericBaseResponse<BulkOperationResponse>>;

public sealed class BulkChangeQuestionLevelCommandHandler(IQuestionRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<BulkChangeQuestionLevelCommand, GenericBaseResponse<BulkOperationResponse>>
{
    public Task<GenericBaseResponse<BulkOperationResponse>> Handle(BulkChangeQuestionLevelCommand request, CancellationToken cancellationToken) =>
        BulkQuestionExecution.RunAsync(repository, unitOfWork, request.Ids,
            ids => repository.SetLevelAsync(ids, request.Level!.Value, cancellationToken), cancellationToken);
}

public sealed class BulkChangeQuestionLevelCommandValidator : AbstractValidator<BulkChangeQuestionLevelCommand>
{
    public BulkChangeQuestionLevelCommandValidator()
    {
        RuleFor(x => x.Ids).BulkIds();
        RuleFor(x => x.Level).NotNull().IsInEnum().WithName(FieldNames.Arabic("Level"));
    }
}
