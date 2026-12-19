using Application.Common;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;
using System.Text.RegularExpressions;

namespace Infrastructure.Repositories;

public static partial class QueryExtensions
{
    /// <summary>Case- and accent-insensitive, so Arabic hamza forms and English casing all match.</summary>
    public const string SearchCollation = "Arabic_100_CI_AI";

    private const int MaxSearchWords = 8;

    /// <summary>Counts the filtered query, then reads one page. The query must already be ordered.</summary>
    public static async Task<PagedResult<T>> ToPagedAsync<T>(this IQueryable<T> query, PageQuery page, CancellationToken cancellationToken)
    {
        var total = await query.CountAsync(cancellationToken);
        var skip = (long)(page.Page - 1) * page.PageSize;
        IReadOnlyList<T> items = skip >= total
            ? []
            : await query.Skip((int)skip).Take(page.PageSize).ToListAsync(cancellationToken);
        return new PagedResult<T>(items, total, page.Page, page.PageSize);
    }

    public static IOrderedQueryable<T> OrderByDirection<T, TKey>(this IQueryable<T> query, Expression<Func<T, TKey>> key, bool descending) =>
        descending ? query.OrderByDescending(key) : query.OrderBy(key);

    /// <summary>
    /// The words of a search term, folded the same way the Arabic columns are folded in SQL:
    /// no harakat, tatweel or backticks, hamzated alef as a bare alef, and ة/ى treated as ه/ي.
    /// </summary>
    public static string[] SearchWords(string? search) =>
        string.IsNullOrWhiteSpace(search)
            ? []
            : Ignored().Replace(search, "")
                .Replace('ة', 'ه')
                .Replace('أ', 'ا')
                .Replace('إ', 'ا')
                .Replace('آ', 'ا')
                .Replace('ى', 'ي')
                .Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)
                .Take(MaxSearchWords)
                .ToArray();

    [GeneratedRegex("[\u064B-\u065F\u0670\u0640`]")]
    private static partial Regex Ignored();
}
