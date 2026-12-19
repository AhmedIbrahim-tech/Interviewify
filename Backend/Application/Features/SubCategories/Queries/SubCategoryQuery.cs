using Application.Common;
using System.ComponentModel.DataAnnotations;

namespace Application.Features.SubCategories.Queries;

public sealed class SubCategoryQuery : PageQuery
{
    public int? CategoryId { get; init; }

    [EnumDataType(typeof(SubCategorySort))]
    public SubCategorySort SortBy { get; init; } = SubCategorySort.DisplayOrder;
}
