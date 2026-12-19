using System.ComponentModel.DataAnnotations;

namespace Application.Common;

/// <summary>
/// Query-string parameters shared by every paged GET. Each list adds its own filters and a
/// <c>SortBy</c> enum, so only listed fields can be sorted on.
/// </summary>
public abstract class PageQuery
{
    public const int DefaultPageSize = 20;
    public const int MaxPageSize = 100;
    public const int MaxSearchLength = 200;

    [Range(1, int.MaxValue)]
    public int Page { get; init; } = 1;

    [Range(1, MaxPageSize)]
    public int PageSize { get; init; } = DefaultPageSize;

    [StringLength(MaxSearchLength)]
    public string? Search { get; init; }

    public bool? SortDescending { get; init; }
}
