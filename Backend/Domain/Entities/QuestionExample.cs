using Domain.Enums;

namespace Domain.Entities;

public class QuestionExample
{
    public int Id { get; set; }
    public int QuestionId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Explanation { get; set; } = string.Empty;
    public string? Code { get; set; }
    public string? Language { get; set; }
    public QuestionExampleType Type { get; set; } = QuestionExampleType.PracticalExample;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Question Question { get; set; } = null!;
}
