using System.Text.Json.Serialization;
using Domain.Enums;

namespace Application.Features.Questions.DTOs.Responses;

public record QuestionListItemResponse(int Id, [property: JsonIgnore] string Title, string? TitleAr, int CategoryId, int SubCategoryId, QuestionLevel? Level, bool IsActive, DateTime CreatedAt, string? CategoryName = null, string? SubCategoryName = null, [property: JsonIgnore] string? Answer = null, string? AnswerAr = null, int ExamplesCount = 0, int? DisplayOrder = null);
