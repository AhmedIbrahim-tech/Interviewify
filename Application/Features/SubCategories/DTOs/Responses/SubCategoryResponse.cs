namespace Application.Features.SubCategories.DTOs.Responses;

public record SubCategoryResponse(int Id, string Name, int CategoryId, int DisplayOrder, string? CategoryName = null, string? Version = null);
