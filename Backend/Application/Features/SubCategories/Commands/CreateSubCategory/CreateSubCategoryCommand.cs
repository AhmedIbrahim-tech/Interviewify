using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Mapping;
using Domain.Entities;

namespace Application.Features.SubCategories.Commands.CreateSubCategory;

public sealed record CreateSubCategoryCommand(string Name, int CategoryId, int DisplayOrder = 0)
    : IRequest<GenericBaseResponse<SubCategoryResponse>>;

public sealed class CreateSubCategoryCommandHandler(
    ISubCategoryRepository repository,
    ICategoryRepository categories,
    IUnitOfWork unitOfWork) : IRequestHandler<CreateSubCategoryCommand, GenericBaseResponse<SubCategoryResponse>>
{
    public async Task<GenericBaseResponse<SubCategoryResponse>> Handle(CreateSubCategoryCommand request, CancellationToken cancellationToken)
    {
        if (await categories.GetByIdAsync(request.CategoryId, cancellationToken) == null)
        {
            return GenericBaseResponse<SubCategoryResponse>.ValidationFail(
                [new ValidationError("categoryId", Messages.CategoryNotFound)]);
        }

        var entity = new SubCategory { Name = request.Name, CategoryId = request.CategoryId, DisplayOrder = request.DisplayOrder };
        await repository.AddAsync(entity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<SubCategoryResponse>.Created(SubCategoryMappings.ToResponse(entity), Messages.ModuleCreated);
    }
}

public sealed class CreateSubCategoryCommandValidator : AbstractValidator<CreateSubCategoryCommand>
{
    public CreateSubCategoryCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.CategoryId).GreaterThan(0);
    }
}
