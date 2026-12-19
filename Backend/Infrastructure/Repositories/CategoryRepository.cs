using Application.Abstractions;
using Application.Common;
using Application.Features.Categories.Queries;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public sealed class CategoryRepository(ApplicationDbContext context) : ICategoryRepository
{
    public async Task<IReadOnlyList<Category>> GetAllAsync(bool activeOnly = false, CancellationToken cancellationToken = default)
    {
        var query = context.Categories
            .AsNoTracking()
            .Include(c => c.SubCategories)
            .AsQueryable();
        if (activeOnly)
            query = query.Where(c => c.IsActive);
        return await query.OrderBy(c => c.DisplayOrder).ThenBy(c => c.Name).ThenBy(c => c.Id).ToListAsync(cancellationToken);
    }

    public Task<PagedResult<Category>> GetPagedAsync(CategoryQuery request, CancellationToken cancellationToken = default)
    {
        var query = context.Categories.AsNoTracking().Include(c => c.SubCategories).AsQueryable();
        if (request.IsActive is { } isActive) query = query.Where(c => c.IsActive == isActive);
        foreach (var word in QueryExtensions.SearchWords(request.Search))
        {
            query = query.Where(c =>
                EF.Functions.Collate(c.Name, QueryExtensions.SearchCollation).Contains(word) ||
                EF.Functions.Collate((c.Description ?? "").Replace("ة", "ه").Replace("ى", "ي").Replace("أ", "ا").Replace("إ", "ا").Replace("آ", "ا"), QueryExtensions.SearchCollation).Contains(word));
        }

        var descending = request.SortDescending ?? false;
        var ordered = request.SortBy switch
        {
            CategorySort.Name => query.OrderByDirection(c => c.Name, descending),
            CategorySort.Id => query.OrderByDirection(c => c.Id, descending),
            _ => query.OrderByDirection(c => c.DisplayOrder, descending).ThenBy(c => c.Name),
        };
        return ordered.ThenBy(c => c.Id).ToPagedAsync(request, cancellationToken);
    }

    public Task<int> CountAsync(CancellationToken cancellationToken = default) => context.Categories.CountAsync(cancellationToken);

    public Task<Category?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        context.Categories.Include(c => c.SubCategories).FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

    public async Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await context.Categories
            .AsNoTracking()
            .Include(c => c.SubCategories)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

    public async Task AddAsync(Category entity, CancellationToken cancellationToken = default) =>
        await context.Categories.AddAsync(entity, cancellationToken);

    public void Update(Category entity) => context.Categories.Update(entity);

    public void Delete(Category entity) => context.Categories.Remove(entity);
}
