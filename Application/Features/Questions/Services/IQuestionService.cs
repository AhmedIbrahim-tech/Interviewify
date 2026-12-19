using Application.Common;
using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Queries;

namespace Application.Features.Questions.Services;

public interface IQuestionService
{
    Task<ApiResult<QuestionStatusCountsResponse>> GetStatusCountsAsync(CancellationToken cancellationToken = default);
    Task<ApiResult<IReadOnlyList<QuestionResponse>>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default);
    Task<ApiResult<IReadOnlyList<QuestionResponse>>> GetBySubCategoryIdAsync(int subCategoryId, CancellationToken cancellationToken = default);
    Task<ApiResult<PagedResult<QuestionListItemResponse>>> GetPagedAsync(QuestionQuery query, CancellationToken cancellationToken = default);
    Task<ApiResult<QuestionResponse>> GetByIdAsync(int id, bool includeDrafts, CancellationToken cancellationToken = default);
    Task<ApiResult<QuestionResponse>> CreateAsync(CreateQuestionRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<QuestionResponse>> UpdateAsync(int id, UpdateQuestionRequest dto, CancellationToken cancellationToken = default);
    Task<ApiResult<QuestionResponse>> ToggleStatusAsync(int id, CancellationToken cancellationToken = default);
    Task<ApiResult<bool>> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
