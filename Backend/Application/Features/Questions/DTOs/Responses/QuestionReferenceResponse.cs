namespace Application.Features.Questions.DTOs.Responses;

public record QuestionReferenceResponse(int Id, int QuestionId, string Title, string Url, int DisplayOrder);
