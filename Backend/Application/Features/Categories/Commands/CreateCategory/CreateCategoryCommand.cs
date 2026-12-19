using Application.Features.Categories.DTOs.Responses;

namespace Application.Features.Categories.Commands.CreateCategory;

public sealed record CreateCategoryCommand(string Name, string? Description = null, bool IsActive = true, int DisplayOrder = 0)
    : IRequest<GenericBaseResponse<CategoryResponse>>;
