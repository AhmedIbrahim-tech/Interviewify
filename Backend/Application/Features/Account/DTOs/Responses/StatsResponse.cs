namespace Application.Features.Account.DTOs.Responses;

public record StatsResponse(int CategoryCount, int QuestionCount, int? UserCount);
