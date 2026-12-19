using Application.Common;
using Application.Features.Categories.DTOs.Responses;
using Application.Features.SubCategories.DTOs.Responses;
using Domain.Entities;

namespace Application.Features.Categories.Mapping;

public static class CategoryMappings
{
    public static string VersionOf(Category c) => Updates.Version(c.Name, c.Description, c.IsActive, c.DisplayOrder);

    public static CategoryResponse ToResponse(this Category e) => new(
        e.Id, e.Name, e.Description, e.IsActive, e.DisplayOrder,
        e.SubCategories.OrderBy(s => s.DisplayOrder).ThenBy(s => s.Name).Select(s => new SubCategoryResponse(s.Id, s.Name, s.CategoryId, s.DisplayOrder)).ToList(),
        VersionOf(e));
}
