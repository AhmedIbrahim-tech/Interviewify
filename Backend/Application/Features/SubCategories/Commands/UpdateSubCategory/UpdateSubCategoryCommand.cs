using Application.Features.SubCategories.DTOs.Requests;
using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Mapping;

namespace Application.Features.SubCategories.Commands.UpdateSubCategory;

public sealed record UpdateSubCategoryCommand(int Id, UpdateSubCategoryRequest Body)
    : IRequest<GenericBaseResponse<SubCategoryResponse>>;

public sealed class UpdateSubCategoryCommandHandler(ISubCategoryRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<UpdateSubCategoryCommand, GenericBaseResponse<SubCategoryResponse>>
{
    public async Task<GenericBaseResponse<SubCategoryResponse>> Handle(UpdateSubCategoryCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<SubCategoryResponse>.NotFound(Messages.ModuleNotFound);
        if (Updates.IsStale(request.Body.Version, SubCategoryMappings.VersionOf(entity)))
            return GenericBaseResponse<SubCategoryResponse>.Fail(Messages.StaleData, HttpStatusCode.Conflict, code: ErrorCodes.StaleData);

        entity.Name = request.Body.Name;
        entity.DisplayOrder = request.Body.DisplayOrder ?? entity.DisplayOrder;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<SubCategoryResponse>.Success(SubCategoryMappings.ToResponse(entity), Messages.ModuleUpdated);
    }
}

public sealed class UpdateSubCategoryCommandValidator : AbstractValidator<UpdateSubCategoryCommand>
{
    public UpdateSubCategoryCommandValidator()
    {
        RuleFor(x => x.Body.Name).NotEmpty().MaximumLength(200).WithName(FieldNames.Arabic("Name"));
    }
}
