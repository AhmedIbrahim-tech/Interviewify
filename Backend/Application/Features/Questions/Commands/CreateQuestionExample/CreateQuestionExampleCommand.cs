using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;
using Domain.Entities;
using Domain.Repositories;

namespace Application.Features.Questions.Commands.CreateQuestionExample;

public sealed record CreateQuestionExampleCommand(int QuestionId, QuestionExampleItemRequest Body) : IRequest<GenericBaseResponse<QuestionExampleResponse>>;

public sealed class CreateQuestionExampleCommandHandler(
    IQuestionRepository questions,
    IGenericRepository<QuestionExample> examples,
    IUnitOfWork unitOfWork) : IRequestHandler<CreateQuestionExampleCommand, GenericBaseResponse<QuestionExampleResponse>>
{
    public async Task<GenericBaseResponse<QuestionExampleResponse>> Handle(CreateQuestionExampleCommand request, CancellationToken cancellationToken)
    {
        var q = await questions.GetByIdAsync(request.QuestionId, cancellationToken);
        if (q == null)
            return GenericBaseResponse<QuestionExampleResponse>.NotFound(Messages.QuestionNotFound);

        var nextOrder = request.Body.DisplayOrder > 0
            ? request.Body.DisplayOrder
            : (q.Examples.Count > 0 ? q.Examples.Max(e => e.DisplayOrder) + 1 : 1);

        var entity = new QuestionExample
        {
            QuestionId = request.QuestionId,
            Title = request.Body.Title.Trim(),
            Explanation = request.Body.Explanation.Trim(),
            Code = string.IsNullOrWhiteSpace(request.Body.Code) ? null : request.Body.Code,
            Language = string.IsNullOrWhiteSpace(request.Body.Language) ? null : request.Body.Language.Trim(),
            Type = request.Body.Type,
            DisplayOrder = nextOrder,
        };
        await examples.AddAsync(entity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return GenericBaseResponse<QuestionExampleResponse>.Created(entity.ToResponse(), Messages.QuestionExampleCreated);
    }
}

public sealed class CreateQuestionExampleCommandValidator : AbstractValidator<CreateQuestionExampleCommand>
{
    public CreateQuestionExampleCommandValidator()
    {
        RuleFor(x => x.QuestionId).GreaterThan(0);
        RuleFor(x => x.Body).NotNull().SetValidator(new QuestionExampleItemValidator());
    }
}
