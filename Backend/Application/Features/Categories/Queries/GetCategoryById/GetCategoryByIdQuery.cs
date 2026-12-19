using Application.Features.Categories.DTOs.Responses;
using Application.Features.Categories.Mapping;

namespace Application.Features.Categories.Queries.GetCategoryById;

public sealed record GetCategoryByIdQuery(int Id) : IRequest<GenericBaseResponse<CategoryResponse>>;

public sealed class GetCategoryByIdQueryHandler(ICategoryRepository repository)
    : IRequestHandler<GetCategoryByIdQuery, GenericBaseResponse<CategoryResponse>>
{
    public async Task<GenericBaseResponse<CategoryResponse>> Handle(GetCategoryByIdQuery request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdAsync(request.Id, cancellationToken);
        return entity == null
            ? GenericBaseResponse<CategoryResponse>.NotFound(Messages.CategoryNotFound)
            : GenericBaseResponse<CategoryResponse>.Success(CategoryMappings.ToResponse(entity));
    }
}
