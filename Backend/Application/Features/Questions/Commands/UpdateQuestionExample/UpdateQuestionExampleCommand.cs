using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Commands.UpdateQuestionExample;

public sealed record UpdateQuestionExampleCommand(int QuestionId, int ExampleId, QuestionExampleItemRequest Body) : IRequest<GenericBaseResponse<QuestionExampleResponse>>;

public sealed class UpdateQuestionExampleCommandHandler(
    IQuestionRepository questions,
    IUnitOfWork unitOfWork) : IRequestHandler<UpdateQuestionExampleCommand, GenericBaseResponse<QuestionExampleResponse>>
{
    public async Task<GenericBaseResponse<QuestionExampleResponse>> Handle(UpdateQuestionExampleCommand request, CancellationToken cancellationToken)
    {
        var q = await questions.GetByIdForUpdateAsync(request.QuestionId, cancellationToken);
        if (q == null)
            return GenericBaseResponse<QuestionExampleResponse>.NotFound(Messages.QuestionNotFound);

        var example = q.Examples.FirstOrDefault(e => e.Id == request.ExampleId);
        if (example == null)
            return GenericBaseResponse<QuestionExampleResponse>.NotFound(Messages.QuestionExampleNotFound);

        example.Title = request.Body.Title.Trim();
        example.Explanation = request.Body.Explanation.Trim();
        example.Code = string.IsNullOrWhiteSpace(request.Body.Code) ? null : request.Body.Code;
        example.Language = string.IsNullOrWhiteSpace(request.Body.Language) ? null : request.Body.Language.Trim();
        example.Type = request.Body.Type;
        if (request.Body.DisplayOrder >= 0)
            example.DisplayOrder = request.Body.DisplayOrder;

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<QuestionExampleResponse>.Success(example.ToResponse(), Messages.QuestionExampleUpdated);
    }
}

public sealed class UpdateQuestionExampleCommandValidator : AbstractValidator<UpdateQuestionExampleCommand>
{
    public UpdateQuestionExampleCommandValidator()
    {
        RuleFor(x => x.QuestionId).GreaterThan(0);
        RuleFor(x => x.ExampleId).GreaterThan(0);
        RuleFor(x => x.Body).NotNull().SetValidator(new QuestionExampleItemValidator());
    }
}
