using Domain.Enums;

namespace Application.Features.Questions.DTOs.Responses;

public record QuestionListItemResponse(int Id, string Title, string? TitleAr, int CategoryId, int SubCategoryId, QuestionLevel? Level, bool IsActive, DateTime CreatedAt, string? CategoryName = null, string? SubCategoryName = null, string? Answer = null, string? AnswerAr = null);
