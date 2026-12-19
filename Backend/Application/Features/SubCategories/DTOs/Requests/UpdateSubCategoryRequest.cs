namespace Application.Features.SubCategories.DTOs.Requests;

public record UpdateSubCategoryRequest(string Name, int? DisplayOrder = null, string? Version = null);
