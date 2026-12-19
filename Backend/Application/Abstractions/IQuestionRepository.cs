using Application.Common;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Queries;
using Domain.Entities;

namespace Application.Abstractions;

public interface IQuestionRepository
{
    Task<IReadOnlyList<Question>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Question>> GetBySubCategoryIdAsync(int subCategoryId, CancellationToken cancellationToken = default);
    Task<PagedResult<Question>> GetPagedAsync(QuestionQuery request, CancellationToken cancellationToken = default);
    Task<IReadOnlyDictionary<int, int>> GetExampleCountsAsync(IEnumerable<int> questionIds, CancellationToken cancellationToken = default);
    Task<QuestionStatusCountsResponse> GetStatusCountsAsync(CancellationToken cancellationToken = default);
    Task<Question?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<Question?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default);
    Task AddAsync(Question entity, CancellationToken cancellationToken = default);
    void Update(Question entity);
    void Delete(Question entity);
}
