using System.Text.Json.Serialization;
using Domain.Enums;

namespace Application.Features.Questions.DTOs.Responses;

public record QuestionResponse(int Id, [property: JsonIgnore] string Title, string? TitleAr, [property: JsonIgnore] string Answer, string? AnswerAr, int CategoryId, int SubCategoryId, QuestionLevel? Level, bool IsActive, DateTime CreatedAt, string? CategoryName = null, string? SubCategoryName = null, string? Version = null, IReadOnlyList<QuestionExampleResponse>? Examples = null, IReadOnlyList<QuestionReferenceResponse>? References = null, int? DisplayOrder = null);
