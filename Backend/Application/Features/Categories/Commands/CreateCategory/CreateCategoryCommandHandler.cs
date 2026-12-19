using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Mapping;
using Domain.Entities;

namespace Application.Features.Categories.Commands.CreateCategory;

public sealed class CreateCategoryCommandHandler(ICategoryRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<CreateCategoryCommand, GenericBaseResponse<CategoryResponse>>
{
    public async Task<GenericBaseResponse<CategoryResponse>> Handle(CreateCategoryCommand request, CancellationToken cancellationToken)
    {
        var entity = new Category
        {
            Name = request.Name,
            Description = request.Description,
            IsActive = request.IsActive,
            DisplayOrder = request.DisplayOrder,
        };
        await repository.AddAsync(entity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<CategoryResponse>.Created(CategoryMappings.ToResponse(entity), Messages.CategoryCreated);
    }
}
