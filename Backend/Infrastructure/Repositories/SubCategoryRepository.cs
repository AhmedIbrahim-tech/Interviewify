using Application.Abstractions;
using Application.Common;
using Application.Features.SubCategories.Queries;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public sealed class SubCategoryRepository(ApplicationDbContext context) : ISubCategoryRepository
{
    public async Task<IReadOnlyList<SubCategory>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await context.SubCategories.AsNoTracking().Include(s => s.Category).OrderBy(s => s.DisplayOrder).ThenBy(s => s.Name).ThenBy(s => s.Id).ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<SubCategory>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default) =>
        await context.SubCategories.AsNoTracking().Include(s => s.Category).Where(s => s.CategoryId == categoryId).OrderBy(s => s.DisplayOrder).ThenBy(s => s.Name).ToListAsync(cancellationToken);

    public Task<PagedResult<SubCategory>> GetPagedAsync(SubCategoryQuery request, CancellationToken cancellationToken = default)
    {
        var query = context.SubCategories.AsNoTracking().Include(s => s.Category).AsQueryable();
        if (request.CategoryId is { } categoryId) query = query.Where(s => s.CategoryId == categoryId);
        foreach (var word in QueryExtensions.SearchWords(request.Search))
        {
            query = query.Where(s =>
                EF.Functions.Collate(s.Name, QueryExtensions.SearchCollation).Contains(word) ||
                EF.Functions.Collate(s.Category.Name, QueryExtensions.SearchCollation).Contains(word));
        }

        var descending = request.SortDescending ?? false;
        var ordered = request.SortBy switch
        {
            SubCategorySort.Name => query.OrderByDirection(s => s.Name, descending),
            SubCategorySort.Category => query.OrderByDirection(s => s.Category.Name, descending).ThenBy(s => s.DisplayOrder),
            _ => query.OrderByDirection(s => s.DisplayOrder, descending).ThenBy(s => s.Name),
        };
        return ordered.ThenBy(s => s.Id).ToPagedAsync(request, cancellationToken);
    }

    public Task<SubCategory?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        context.SubCategories.Include(s => s.Category).FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

    public Task<bool> HasQuestionsAsync(int id, CancellationToken cancellationToken = default) =>
        context.Questions.AnyAsync(q => q.SubCategoryId == id, cancellationToken);

    public async Task<SubCategory?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await context.SubCategories.AsNoTracking().Include(s => s.Category).FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

    public async Task AddAsync(SubCategory entity, CancellationToken cancellationToken = default) =>
        await context.SubCategories.AddAsync(entity, cancellationToken);

    public void Update(SubCategory entity) => context.SubCategories.Update(entity);

    public void Delete(SubCategory entity) => context.SubCategories.Remove(entity);
}
