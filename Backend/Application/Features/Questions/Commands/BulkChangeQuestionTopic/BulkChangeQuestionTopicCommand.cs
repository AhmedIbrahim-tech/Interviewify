using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Validators;

namespace Application.Features.Questions.Commands.BulkChangeQuestionTopic;

public sealed record BulkChangeQuestionTopicCommand(int[] Ids, int SubCategoryId) : IRequest<GenericBaseResponse<BulkOperationResponse>>;

public sealed class BulkChangeQuestionTopicCommandHandler(
    IQuestionRepository repository,
    ISubCategoryRepository modules,
    IUnitOfWork unitOfWork)
    : IRequestHandler<BulkChangeQuestionTopicCommand, GenericBaseResponse<BulkOperationResponse>>
{
    public async Task<GenericBaseResponse<BulkOperationResponse>> Handle(BulkChangeQuestionTopicCommand request, CancellationToken cancellationToken)
    {
        var module = await modules.GetByIdAsync(request.SubCategoryId, cancellationToken);
        if (module == null)
            return GenericBaseResponse<BulkOperationResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.ModuleNotFound)]);

        return await BulkQuestionExecution.RunAsync(repository, unitOfWork, request.Ids,
            ids => repository.MoveAsync(ids, module.CategoryId, module.Id, cancellationToken), cancellationToken,
            // A topic change never moves a question to another category behind the admin's back.
            async ids => await repository.AnyOutsideCategoryAsync(ids, module.CategoryId, cancellationToken)
                ? GenericBaseResponse<BulkOperationResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.SelectionSpansCategories)])
                : null);
    }
}

public sealed class BulkChangeQuestionTopicCommandValidator : AbstractValidator<BulkChangeQuestionTopicCommand>
{
    public BulkChangeQuestionTopicCommandValidator()
    {
        RuleFor(x => x.Ids).BulkIds();
        RuleFor(x => x.SubCategoryId).GreaterThan(0).WithName(FieldNames.Arabic("SubCategoryId"));
    }
}
