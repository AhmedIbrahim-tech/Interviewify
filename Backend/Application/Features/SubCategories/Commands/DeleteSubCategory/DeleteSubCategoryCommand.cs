namespace Application.Features.SubCategories.Commands.DeleteSubCategory;

public sealed record DeleteSubCategoryCommand(int Id) : IRequest<GenericBaseResponse<bool>>;

public sealed class DeleteSubCategoryCommandHandler(ISubCategoryRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<DeleteSubCategoryCommand, GenericBaseResponse<bool>>
{
    public async Task<GenericBaseResponse<bool>> Handle(DeleteSubCategoryCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<bool>.NotFound(Messages.ModuleNotFound);
        if (await repository.HasQuestionsAsync(request.Id, cancellationToken))
            return GenericBaseResponse<bool>.Conflict(Messages.ModuleHasQuestions);

        repository.Delete(entity);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<bool>.Success(true, Messages.ModuleDeleted);
    }
}
