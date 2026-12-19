namespace Application.Features.Questions.Queries;

public enum QuestionSort
{
    CreatedAt,
    Title,
    Level,
    Status,
    /// <summary>For studying: easiest first, except that a category with a fixed order follows it.</summary>
    ReadingOrder
}
