using Domain.Enums;

namespace Application.Features.Questions.DTOs.Requests;

public sealed record QuestionExampleItemRequest(
    int? Id,
    string Title,
    string Explanation,
    string? Code = null,
    string? Language = null,
    QuestionExampleType Type = QuestionExampleType.PracticalExample,
    int DisplayOrder = 0);
