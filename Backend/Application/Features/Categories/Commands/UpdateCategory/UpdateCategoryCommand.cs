using Application.Features.Categories.DTOs.Requests;
using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Mapping;

namespace Application.Features.Categories.Commands.UpdateCategory;

public sealed record UpdateCategoryCommand(int Id, UpdateCategoryRequest Body) : IRequest<GenericBaseResponse<CategoryResponse>>;

public sealed class UpdateCategoryCommandHandler(ICategoryRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<UpdateCategoryCommand, GenericBaseResponse<CategoryResponse>>
{
    public async Task<GenericBaseResponse<CategoryResponse>> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<CategoryResponse>.NotFound(Messages.CategoryNotFound);
        if (Updates.IsStale(request.Body.Version, CategoryMappings.VersionOf(entity)))
            return GenericBaseResponse<CategoryResponse>.Fail(Messages.StaleData, HttpStatusCode.Conflict, code: ErrorCodes.StaleData);

        entity.Name = request.Body.Name;
        entity.Description = Updates.Optional(entity.Description, request.Body.Description);
        entity.IsActive = request.Body.IsActive ?? entity.IsActive;
        entity.DisplayOrder = request.Body.DisplayOrder ?? entity.DisplayOrder;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<CategoryResponse>.Success(CategoryMappings.ToResponse(entity), Messages.CategoryUpdated);
    }
}

public sealed class UpdateCategoryCommandValidator : AbstractValidator<UpdateCategoryCommand>
{
    public UpdateCategoryCommandValidator()
    {
        RuleFor(x => x.Body.Name).NotEmpty().MaximumLength(200).WithName(FieldNames.Arabic("Name"));
        RuleFor(x => x.Body.Description).MaximumLength(2000)
            .When(x => x.Body.Description != null && x.Body.Description.Length > 0)
            .WithName(FieldNames.Arabic("Description"));
    }
}
