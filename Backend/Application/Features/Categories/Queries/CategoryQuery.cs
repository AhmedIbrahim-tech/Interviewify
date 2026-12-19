using Application.Common;
using System.ComponentModel.DataAnnotations;

namespace Application.Features.Categories.Queries;

public sealed class CategoryQuery : PageQuery
{
    public bool? IsActive { get; init; }

    [EnumDataType(typeof(CategorySort))]
    public CategorySort SortBy { get; init; } = CategorySort.DisplayOrder;
}
