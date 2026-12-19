namespace Application.Features.Questions.DTOs.Requests;

public record QuestionReferenceItemRequest(int? Id, string Title, string Url, int DisplayOrder = 0);
