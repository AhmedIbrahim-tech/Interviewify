using Application.Features.SubCategories.DTOs.Responses;

namespace Application.Features.Categories.DTOs.Responses;

public record CategoryResponse(
    int Id,
    string Name,
    string? Description,
    bool IsActive,
    int DisplayOrder,
    IReadOnlyList<SubCategoryResponse> SubCategories,
    string? Version = null
);
