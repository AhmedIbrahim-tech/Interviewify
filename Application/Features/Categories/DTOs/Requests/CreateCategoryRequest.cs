namespace Application.Features.Categories.DTOs.Requests;

public record CreateCategoryRequest(
    string Name,
    string? Description = null,
    bool IsActive = true,
    int DisplayOrder = 0
);
