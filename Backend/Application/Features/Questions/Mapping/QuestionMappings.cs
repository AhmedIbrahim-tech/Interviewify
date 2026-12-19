using Application.Common;
using Application.Features.Questions.DTOs.Responses;
using Domain.Entities;

namespace Application.Features.Questions.Mapping;

public static class QuestionMappings
{
    public static string VersionOf(Question q) =>
        Updates.Version(q.Title, q.TitleAr, q.Answer, q.AnswerAr, q.CategoryId, q.SubCategoryId, q.Level, q.IsActive);

    public static QuestionExampleResponse ToResponse(this QuestionExample e) =>
        new(e.Id, e.QuestionId, e.Title, e.Explanation, e.Code, e.Language, e.Type, e.DisplayOrder);

    public static QuestionReferenceResponse ToResponse(this QuestionReference r) =>
        new(r.Id, r.QuestionId, r.Title, r.Url, r.DisplayOrder);

    public static QuestionResponse ToResponse(this Question e) => new(
        e.Id, e.Title, e.TitleAr, e.Answer, e.AnswerAr, e.CategoryId, e.SubCategoryId,
        e.Level, e.IsActive, e.CreatedAt, e.Category?.Name, e.SubCategory?.Name, VersionOf(e),
        e.Examples.OrderBy(x => x.DisplayOrder).ThenBy(x => x.Id).Select(ToResponse).ToList(),
        e.References.OrderBy(x => x.DisplayOrder).ThenBy(x => x.Id).Select(ToResponse).ToList(), e.DisplayOrder);

    /// <summary>List rows leave the answers out unless the caller asks for them.</summary>
    public static QuestionListItemResponse ToListItem(this Question e, bool includeAnswers, int examplesCount = 0) => new(e.Id, e.Title, e.TitleAr, e.CategoryId,
        e.SubCategoryId, e.Level, e.IsActive, e.CreatedAt, e.Category?.Name, e.SubCategory?.Name,
        includeAnswers ? e.Answer : null, includeAnswers ? e.AnswerAr : null, examplesCount, e.DisplayOrder);
}
