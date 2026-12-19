using Application.Common;
using Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace Application.Features.Questions.Queries;

public sealed class QuestionQuery : PageQuery
{
    public const int MaxIds = 100;

    public int? CategoryId { get; init; }
    public int? SubCategoryId { get; init; }

    [EnumDataType(typeof(QuestionLevel))]
    public QuestionLevel? Level { get; init; }

    /// <summary>Honoured for admins only; everyone else always gets published questions.</summary>
    public bool? IsActive { get; set; }

    /// <summary>Also leaves out questions in hidden categories. Always on for everyone but admins.</summary>
    public bool PublicOnly { get; set; }

    /// <summary>Restricts the list to these questions, e.g. the reader's review list.</summary>
    [MaxLength(MaxIds)]
    public int[]? Ids { get; init; }

    public bool IncludeAnswers { get; init; }

    [EnumDataType(typeof(QuestionSort))]
    public QuestionSort SortBy { get; init; } = QuestionSort.CreatedAt;
}
