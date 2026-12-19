namespace Application.Features.Questions.Commands.DeleteQuestion;

public sealed record DeleteQuestionCommand(int Id) : IRequest<GenericBaseResponse<bool>>;

public sealed class DeleteQuestionCommandHandler(IQuestionRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<DeleteQuestionCommand, GenericBaseResponse<bool>>
{
    public async Task<GenericBaseResponse<bool>> Handle(DeleteQuestionCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<bool>.NotFound(Messages.QuestionNotFound);
        repository.Delete(entity);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<bool>.Success(true, Messages.QuestionDeleted);
    }
}
