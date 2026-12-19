namespace Application.Features.Questions.DTOs.Responses;

/// <summary><c>Unchanged</c> counts selected records that already had the requested value.</summary>
public sealed record BulkOperationResponse(int Affected, int Unchanged);
