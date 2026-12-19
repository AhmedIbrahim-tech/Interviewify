namespace Application.Features.SubCategories.DTOs.Requests;

public record CreateSubCategoryRequest(string Name, int CategoryId, int DisplayOrder = 0);
