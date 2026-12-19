using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Mapping;

namespace Application.Features.SubCategories.Queries.GetSubCategoryById;

public sealed record GetSubCategoryByIdQuery(int Id) : IRequest<GenericBaseResponse<SubCategoryResponse>>;

public sealed class GetSubCategoryByIdQueryHandler(ISubCategoryRepository repository)
    : IRequestHandler<GetSubCategoryByIdQuery, GenericBaseResponse<SubCategoryResponse>>
{
    public async Task<GenericBaseResponse<SubCategoryResponse>> Handle(GetSubCategoryByIdQuery request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdAsync(request.Id, cancellationToken);
        return entity == null
            ? GenericBaseResponse<SubCategoryResponse>.NotFound(Messages.ModuleNotFound)
            : GenericBaseResponse<SubCategoryResponse>.Success(SubCategoryMappings.ToResponse(entity));
    }
}
