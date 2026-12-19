using Application.Common;
using Application.Features.Categories.Queries;
using Domain.Entities;

namespace Application.Abstractions;

public interface ICategoryRepository
{
    Task<IReadOnlyList<Category>> GetAllAsync(bool activeOnly = false, CancellationToken cancellationToken = default);
    Task<PagedResult<Category>> GetPagedAsync(CategoryQuery request, CancellationToken cancellationToken = default);
    Task<int> CountAsync(CancellationToken cancellationToken = default);
    Task<Category?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default);
    Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task AddAsync(Category entity, CancellationToken cancellationToken = default);
    void Update(Category entity);
    void Delete(Category entity);
}
