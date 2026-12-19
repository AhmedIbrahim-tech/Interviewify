namespace Application.Features.Questions.Commands.DeleteQuestionExample;

public sealed record DeleteQuestionExampleCommand(int QuestionId, int ExampleId) : IRequest<GenericBaseResponse<object?>>;

public sealed class DeleteQuestionExampleCommandHandler(
    IQuestionRepository questions,
    IUnitOfWork unitOfWork) : IRequestHandler<DeleteQuestionExampleCommand, GenericBaseResponse<object?>>
{
    public async Task<GenericBaseResponse<object?>> Handle(DeleteQuestionExampleCommand request, CancellationToken cancellationToken)
    {
        var q = await questions.GetByIdForUpdateAsync(request.QuestionId, cancellationToken);
        if (q == null)
            return GenericBaseResponse<object?>.NotFound(Messages.QuestionNotFound);

        var example = q.Examples.FirstOrDefault(e => e.Id == request.ExampleId);
        if (example == null)
            return GenericBaseResponse<object?>.NotFound(Messages.QuestionExampleNotFound);

        q.Examples.Remove(example);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<object?>.Success(null, Messages.QuestionExampleDeleted);
    }
}
