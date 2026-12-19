namespace Application.Features.Categories.DTOs.Requests;

public record UpdateCategoryRequest(
    string Name,
    string? Description,
    bool? IsActive,
    int? DisplayOrder,
    string? Version = null
);
