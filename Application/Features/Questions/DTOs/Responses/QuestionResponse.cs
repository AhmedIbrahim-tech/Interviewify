using Domain.Enums;

namespace Application.Features.Questions.DTOs.Responses;

public record QuestionResponse(int Id, string Title, string? TitleAr, string Answer, string? AnswerAr, int CategoryId, int SubCategoryId, QuestionLevel? Level, bool IsActive, DateTime CreatedAt, string? CategoryName = null, string? SubCategoryName = null, string? Version = null);
