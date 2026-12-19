using Application.Common;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Queries;
using Domain.Entities;
using Domain.Enums;

namespace Application.Abstractions;

public interface IQuestionRepository
{
    Task<IReadOnlyList<Question>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Question>> GetBySubCategoryIdAsync(int subCategoryId, CancellationToken cancellationToken = default);
    Task<PagedResult<Question>> GetPagedAsync(QuestionQuery request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<QuestionSelectionItemResponse>> GetSelectionAsync(QuestionQuery request, int take, CancellationToken cancellationToken = default);
    /// <summary>Row-locks the questions for the current transaction and returns how many of them exist.</summary>
    Task<int> LockAsync(int[] ids, CancellationToken cancellationToken = default);
    Task<int> SetStatusAsync(int[] ids, bool isActive, CancellationToken cancellationToken = default);
    Task<int> SetLevelAsync(int[] ids, QuestionLevel level, CancellationToken cancellationToken = default);
    Task<int> MoveAsync(int[] ids, int categoryId, int subCategoryId, CancellationToken cancellationToken = default);
    Task<bool> AnyOutsideCategoryAsync(int[] ids, int categoryId, CancellationToken cancellationToken = default);
    Task<int> DeleteManyAsync(int[] ids, CancellationToken cancellationToken = default);
    Task<IReadOnlyDictionary<int, int>> GetExampleCountsAsync(IEnumerable<int> questionIds, CancellationToken cancellationToken = default);
    Task<QuestionStatusCountsResponse> GetStatusCountsAsync(CancellationToken cancellationToken = default);
    Task<Question?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<Question?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default);
    Task AddAsync(Question entity, CancellationToken cancellationToken = default);
    void Update(Question entity);
    void Delete(Question entity);
}
