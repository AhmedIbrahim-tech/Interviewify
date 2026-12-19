using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Validators;

namespace Application.Features.Questions.Commands.BulkMoveQuestions;

public sealed record BulkMoveQuestionsCommand(int[] Ids, int CategoryId, int SubCategoryId) : IRequest<GenericBaseResponse<BulkOperationResponse>>;

public sealed class BulkMoveQuestionsCommandHandler(
    IQuestionRepository repository,
    ISubCategoryRepository modules,
    IUnitOfWork unitOfWork)
    : IRequestHandler<BulkMoveQuestionsCommand, GenericBaseResponse<BulkOperationResponse>>
{
    public async Task<GenericBaseResponse<BulkOperationResponse>> Handle(BulkMoveQuestionsCommand request, CancellationToken cancellationToken)
    {
        var module = await modules.GetByIdAsync(request.SubCategoryId, cancellationToken);
        if (module == null)
            return GenericBaseResponse<BulkOperationResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.ModuleNotFound)]);
        if (module.CategoryId != request.CategoryId)
            return GenericBaseResponse<BulkOperationResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.ModuleNotInCategory)]);

        return await BulkQuestionExecution.RunAsync(repository, unitOfWork, request.Ids,
            ids => repository.MoveAsync(ids, module.CategoryId, module.Id, cancellationToken), cancellationToken);
    }
}

public sealed class BulkMoveQuestionsCommandValidator : AbstractValidator<BulkMoveQuestionsCommand>
{
    public BulkMoveQuestionsCommandValidator()
    {
        RuleFor(x => x.Ids).BulkIds();
        RuleFor(x => x.CategoryId).GreaterThan(0).WithName(FieldNames.Arabic("CategoryId"));
        RuleFor(x => x.SubCategoryId).GreaterThan(0).WithName(FieldNames.Arabic("SubCategoryId"));
    }
}
