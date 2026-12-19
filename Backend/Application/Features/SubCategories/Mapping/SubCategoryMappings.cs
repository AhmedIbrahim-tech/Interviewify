using Application.Common;
using Application.Features.SubCategories.DTOs.Responses;
using Domain.Entities;

namespace Application.Features.SubCategories.Mapping;

public static class SubCategoryMappings
{
    public static string VersionOf(SubCategory s) => Updates.Version(s.Name, s.CategoryId, s.DisplayOrder);

    public static SubCategoryResponse ToResponse(this SubCategory e) =>
        new(e.Id, e.Name, e.CategoryId, e.DisplayOrder, e.Category?.Name, VersionOf(e));
}
