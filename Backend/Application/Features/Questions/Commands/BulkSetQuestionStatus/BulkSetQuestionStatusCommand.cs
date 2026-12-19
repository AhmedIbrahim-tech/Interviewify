using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Validators;

namespace Application.Features.Questions.Commands.BulkSetQuestionStatus;

public sealed record BulkSetQuestionStatusCommand(int[] Ids, bool IsActive) : IRequest<GenericBaseResponse<BulkOperationResponse>>;

public sealed class BulkSetQuestionStatusCommandHandler(IQuestionRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<BulkSetQuestionStatusCommand, GenericBaseResponse<BulkOperationResponse>>
{
    public Task<GenericBaseResponse<BulkOperationResponse>> Handle(BulkSetQuestionStatusCommand request, CancellationToken cancellationToken) =>
        BulkQuestionExecution.RunAsync(repository, unitOfWork, request.Ids,
            ids => repository.SetStatusAsync(ids, request.IsActive, cancellationToken), cancellationToken);
}

public sealed class BulkSetQuestionStatusCommandValidator : AbstractValidator<BulkSetQuestionStatusCommand>
{
    public BulkSetQuestionStatusCommandValidator()
    {
        RuleFor(x => x.Ids).BulkIds();
    }
}
