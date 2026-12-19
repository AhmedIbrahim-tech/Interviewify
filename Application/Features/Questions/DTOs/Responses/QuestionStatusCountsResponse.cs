namespace Application.Features.Questions.DTOs.Responses;

public record QuestionStatusCountsResponse(int Total, int Published, int Drafts);
