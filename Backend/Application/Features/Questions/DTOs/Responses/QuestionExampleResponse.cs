using Domain.Enums;

namespace Application.Features.Questions.DTOs.Responses;

public sealed record QuestionExampleResponse(
    int Id,
    int QuestionId,
    string Title,
    string Explanation,
    string? Code,
    string? Language,
    QuestionExampleType Type,
    int DisplayOrder);
