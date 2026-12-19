using Application.Abstractions;
using Application.Common;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Queries;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public sealed class QuestionRepository(ApplicationDbContext context) : IQuestionRepository
{
    public async Task<IReadOnlyList<Question>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default) =>
        await context.Questions.AsNoTracking().Include(q => q.Category).Include(q => q.SubCategory).Where(q => q.CategoryId == categoryId && q.IsActive).OrderBy(q => q.DisplayOrder == null).ThenBy(q => q.DisplayOrder).ThenBy(q => (int?)q.Level ?? int.MaxValue).ThenBy(q => q.SubCategoryId).ThenBy(q => q.CreatedAt).ThenBy(q => q.Id).ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Question>> GetBySubCategoryIdAsync(int subCategoryId, CancellationToken cancellationToken = default) =>
        await context.Questions.AsNoTracking().Include(q => q.Category).Include(q => q.SubCategory).Where(q => q.SubCategoryId == subCategoryId && q.IsActive).OrderBy(q => q.DisplayOrder == null).ThenBy(q => q.DisplayOrder).ThenBy(q => (int?)q.Level ?? int.MaxValue).ThenBy(q => q.CreatedAt).ThenBy(q => q.Id).ToListAsync(cancellationToken);

    public Task<PagedResult<Question>> GetPagedAsync(QuestionQuery request, CancellationToken cancellationToken = default)
    {
        var query = Filter(context.Questions.AsNoTracking().Include(q => q.Category).Include(q => q.SubCategory), request);

        var descending = request.SortDescending ?? request.SortBy == QuestionSort.CreatedAt;
        var all = context.Questions;
        var ordered = request.SortBy switch
        {
            QuestionSort.Title => query.OrderByDirection(q => q.TitleAr ?? "", descending).ThenBy(q => q.DisplayOrder),
            QuestionSort.Level => query.OrderByDirection(q => (int?)q.Level ?? int.MaxValue, descending).ThenBy(q => q.DisplayOrder),
            QuestionSort.Status => query.OrderByDirection(q => q.IsActive, descending).ThenBy(q => q.DisplayOrder),
            // Unordered questions all share a null position, so level decides among them as it did before.
            QuestionSort.ReadingOrder => query.OrderBy(q => q.DisplayOrder != null).ThenBy(q => q.DisplayOrder)
                .ThenBy(q => (int?)q.Level ?? int.MaxValue),
            // By date, an ordered set counts as one batch (dated by its first question) kept in its own order.
            _ => query.OrderByDirection(q => q.DisplayOrder == null
                    ? q.CreatedAt
                    : all.Where(x => x.CategoryId == q.CategoryId && x.DisplayOrder != null).Min(x => x.CreatedAt), descending)
                .ThenBy(q => q.DisplayOrder),
        };
        // The id breaks ties, so a row can never appear on two pages.
        return ordered.ThenBy(q => q.Id).ToPagedAsync(request, cancellationToken);
    }

    /// <summary>The one definition of "matching the filters", shared by the list and by "select all results".</summary>
    private static IQueryable<Question> Filter(IQueryable<Question> query, QuestionQuery request)
    {
        if (request.CategoryId is { } categoryId) query = query.Where(q => q.CategoryId == categoryId);
        if (request.SubCategoryId is { } subCategoryId) query = query.Where(q => q.SubCategoryId == subCategoryId);
        if (request.Level is { } level) query = query.Where(q => q.Level == level);
        if (request.IsActive is { } isActive) query = query.Where(q => q.IsActive == isActive);
        if (request.PublicOnly) query = query.Where(q => q.Category.IsActive);
        if (request.Ids is { Length: > 0 } ids) query = query.Where(q => ids.Contains(q.Id));

        // Every word must appear in some field: Arabic text, or an English technical term.
        foreach (var word in QueryExtensions.SearchWords(request.Search))
        {
            query = query.Where(q =>
                EF.Functions.Collate((q.TitleAr ?? "").Replace("ة", "ه").Replace("ى", "ي").Replace("أ", "ا").Replace("إ", "ا").Replace("آ", "ا").Replace("`", ""), QueryExtensions.SearchCollation).Contains(word) ||
                EF.Functions.Collate((q.AnswerAr ?? "").Replace("ة", "ه").Replace("ى", "ي").Replace("أ", "ا").Replace("إ", "ا").Replace("آ", "ا").Replace("`", ""), QueryExtensions.SearchCollation).Contains(word) ||
                EF.Functions.Collate(q.Category.Name, QueryExtensions.SearchCollation).Contains(word) ||
                EF.Functions.Collate(q.SubCategory.Name, QueryExtensions.SearchCollation).Contains(word));
        }
        return query;
    }

    public async Task<IReadOnlyList<QuestionSelectionItemResponse>> GetSelectionAsync(QuestionQuery request, int take, CancellationToken cancellationToken = default) =>
        await Filter(context.Questions.AsNoTracking(), request)
            .OrderBy(q => q.Id)
            .Take(take)
            .Select(q => new QuestionSelectionItemResponse(q.Id, q.CategoryId))
            .ToListAsync(cancellationToken);

    public Task<int> LockAsync(int[] ids, CancellationToken cancellationToken = default) =>
        // Writing a column onto itself takes an exclusive row lock until the transaction ends.
        Selected(ids).ExecuteUpdateAsync(s => s.SetProperty(q => q.IsActive, q => q.IsActive), cancellationToken);

    public Task<int> SetStatusAsync(int[] ids, bool isActive, CancellationToken cancellationToken = default) =>
        Selected(ids).Where(q => q.IsActive != isActive)
            .ExecuteUpdateAsync(s => s.SetProperty(q => q.IsActive, isActive), cancellationToken);

    public Task<int> SetLevelAsync(int[] ids, QuestionLevel level, CancellationToken cancellationToken = default) =>
        Selected(ids).Where(q => q.Level != level)
            .ExecuteUpdateAsync(s => s.SetProperty(q => q.Level, level), cancellationToken);

    public Task<int> MoveAsync(int[] ids, int categoryId, int subCategoryId, CancellationToken cancellationToken = default) =>
        Selected(ids).Where(q => q.CategoryId != categoryId || q.SubCategoryId != subCategoryId)
            .ExecuteUpdateAsync(s => s.SetProperty(q => q.DisplayOrder, q => q.CategoryId == categoryId ? q.DisplayOrder : null)
                .SetProperty(q => q.CategoryId, categoryId).SetProperty(q => q.SubCategoryId, subCategoryId), cancellationToken);

    public Task<bool> AnyOutsideCategoryAsync(int[] ids, int categoryId, CancellationToken cancellationToken = default) =>
        Selected(ids).AnyAsync(q => q.CategoryId != categoryId, cancellationToken);

    // Examples and references are removed by the database's cascade, as for a single delete.
    public Task<int> DeleteManyAsync(int[] ids, CancellationToken cancellationToken = default) =>
        Selected(ids).ExecuteDeleteAsync(cancellationToken);

    private IQueryable<Question> Selected(int[] ids) => context.Questions.Where(q => ids.Contains(q.Id));

    public async Task<IReadOnlyDictionary<int, int>> GetExampleCountsAsync(IEnumerable<int> questionIds, CancellationToken cancellationToken = default)
    {
        var ids = questionIds.Distinct().ToArray();
        if (ids.Length == 0) return new Dictionary<int, int>();
        return await context.QuestionExamples
            .Where(e => ids.Contains(e.QuestionId))
            .GroupBy(e => e.QuestionId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, cancellationToken);
    }

    public async Task<QuestionStatusCountsResponse> GetStatusCountsAsync(CancellationToken cancellationToken = default)
    {
        var total = await context.Questions.CountAsync(cancellationToken);
        var published = await context.Questions.CountAsync(q => q.IsActive, cancellationToken);
        return new QuestionStatusCountsResponse(total, published, total - published);
    }

    public async Task<Question?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await context.Questions.AsNoTracking()
            .Include(q => q.Category)
            .Include(q => q.SubCategory)
            .Include(q => q.Examples.OrderBy(e => e.DisplayOrder).ThenBy(e => e.Id))
            .Include(q => q.References.OrderBy(r => r.DisplayOrder).ThenBy(r => r.Id))
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

    public async Task<Question?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        await context.Questions
            .Include(q => q.Category)
            .Include(q => q.SubCategory)
            .Include(q => q.Examples.OrderBy(e => e.DisplayOrder).ThenBy(e => e.Id))
            .Include(q => q.References.OrderBy(r => r.DisplayOrder).ThenBy(r => r.Id))
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

    public async Task AddAsync(Question entity, CancellationToken cancellationToken = default) =>
        await context.Questions.AddAsync(entity, cancellationToken);

    public void Update(Question entity) => context.Questions.Update(entity);

    public void Delete(Question entity) => context.Questions.Remove(entity);
}
