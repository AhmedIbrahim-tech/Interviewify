using Domain.Enums;

namespace Domain.Entities;

public class Question
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? TitleAr { get; set; }
    public string Answer { get; set; } = string.Empty;
    public string? AnswerAr { get; set; }
    public int CategoryId { get; set; }
    public int SubCategoryId { get; set; }
    public QuestionLevel? Level { get; set; }
    /// <summary>Position in a category that has a fixed reading order; null everywhere else.</summary>
    public int? DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Category Category { get; set; } = null!;
    public SubCategory SubCategory { get; set; } = null!;
    public ICollection<QuestionExample> Examples { get; set; } = new List<QuestionExample>();
    public ICollection<QuestionReference> References { get; set; } = new List<QuestionReference>();
}
