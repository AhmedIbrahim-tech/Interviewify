using Application.Common;
using Application.Features.SubCategories.Queries;
using Domain.Entities;

namespace Application.Abstractions;

public interface ISubCategoryRepository
{
    Task<IReadOnlyList<SubCategory>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SubCategory>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default);
    Task<PagedResult<SubCategory>> GetPagedAsync(SubCategoryQuery request, CancellationToken cancellationToken = default);
    Task<SubCategory?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default);
    Task<bool> HasQuestionsAsync(int id, CancellationToken cancellationToken = default);
    Task<SubCategory?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task AddAsync(SubCategory entity, CancellationToken cancellationToken = default);
    void Update(SubCategory entity);
    void Delete(SubCategory entity);
}
