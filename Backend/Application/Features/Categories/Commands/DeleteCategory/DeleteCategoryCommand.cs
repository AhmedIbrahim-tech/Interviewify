namespace Application.Features.Categories.Commands.DeleteCategory;

public sealed record DeleteCategoryCommand(int Id) : IRequest<GenericBaseResponse<bool>>;

public sealed class DeleteCategoryCommandHandler(ICategoryRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<DeleteCategoryCommand, GenericBaseResponse<bool>>
{
    public async Task<GenericBaseResponse<bool>> Handle(DeleteCategoryCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<bool>.NotFound(Messages.CategoryNotFound);
        if (entity.SubCategories.Count > 0) return GenericBaseResponse<bool>.Conflict(Messages.CategoryHasModules);
        repository.Delete(entity);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<bool>.Success(true, Messages.CategoryDeleted);
    }
}
