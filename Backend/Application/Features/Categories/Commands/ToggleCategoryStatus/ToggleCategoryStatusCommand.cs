using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Mapping;

namespace Application.Features.Categories.Commands.ToggleCategoryStatus;

public sealed record ToggleCategoryStatusCommand(int Id) : IRequest<GenericBaseResponse<CategoryResponse>>;

public sealed class ToggleCategoryStatusCommandHandler(ICategoryRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<ToggleCategoryStatusCommand, GenericBaseResponse<CategoryResponse>>
{
    public async Task<GenericBaseResponse<CategoryResponse>> Handle(ToggleCategoryStatusCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<CategoryResponse>.NotFound(Messages.CategoryNotFound);
        entity.IsActive = !entity.IsActive;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<CategoryResponse>.Success(CategoryMappings.ToResponse(entity), entity.IsActive ? Messages.CategoryShown : Messages.CategoryHidden);
    }
}
