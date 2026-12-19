using Domain.Enums;

namespace Application.Features.Questions.DTOs.Requests;

public record UpdateQuestionRequest(string? Title, string? TitleAr, string? Answer, string? AnswerAr, int? CategoryId, int? SubCategoryId, QuestionLevel? Level, bool? IsActive, string? Version = null, IReadOnlyList<QuestionExampleItemRequest>? Examples = null, IReadOnlyList<QuestionReferenceItemRequest>? References = null);
