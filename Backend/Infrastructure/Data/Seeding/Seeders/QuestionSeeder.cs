using System.Text.Json;
using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Data.Seeding.Seeders;

public sealed record QuestionSeedSummary(
    int FilesProcessed,
    int CategoriesSeeded,
    int CategoriesSkipped,
    int CategoriesCreated,
    int TopicsCreated,
    int QuestionsInserted,
    int QuestionsSkipped,
    int ExamplesInserted,
    int ReferencesInserted);

public sealed record QuestionSeedItem(
    string SeedKey,
    string Category,
    string Topic,
    string TitleAr,
    string AnswerAr,
    string Level,
    bool IsActive,
    string? SourceAttribution,
    List<QuestionExampleSeedItem>? Examples,
    List<QuestionReferenceSeedItem>? References,
    int? DisplayOrder = null);

public sealed record QuestionExampleSeedItem(
    string Title,
    string Explanation,
    string? Code,
    string? Language,
    string Type,
    int DisplayOrder);

public sealed record QuestionReferenceSeedItem(
    string Title,
    string Url,
    int DisplayOrder);

/// <summary>
/// Generic, category-agnostic initial question seeder.
/// Discovers *.seed.json files from SeedData/Questions, groups items by Category,
/// and seeds each category only if it currently contains zero questions (Draft or Published).
/// </summary>
public static class QuestionSeeder
{
    public static string DefaultQuestionsDirectory =>
        Path.Combine(AppContext.BaseDirectory, "Data", "Seeding", "SeedData", "Questions");

    public static async Task<QuestionSeedSummary> SeedFromDirectoryAsync(
        ApplicationDbContext context,
        string? directoryPath = null,
        ILogger? logger = null,
        CancellationToken cancellationToken = default)
    {
        var dir = directoryPath ?? DefaultQuestionsDirectory;
        if (!Directory.Exists(dir))
        {
            logger?.LogWarning("Question seed directory not found: {Directory}", dir);
            return new QuestionSeedSummary(0, 0, 0, 0, 0, 0, 0, 0, 0);
        }

        var files = Directory.GetFiles(dir, "*.seed.json", SearchOption.TopDirectoryOnly)
            .OrderBy(f => f, StringComparer.OrdinalIgnoreCase)
            .ToArray();

        if (files.Length == 0)
            return new QuestionSeedSummary(0, 0, 0, 0, 0, 0, 0, 0, 0);

        var allItems = new List<QuestionSeedItem>();
        foreach (var file in files)
        {
            await using var stream = File.OpenRead(file);
            var items = await JsonSerializer.DeserializeAsync<List<QuestionSeedItem>>(stream, cancellationToken: cancellationToken)
                ?? throw new InvalidOperationException($"Seed file '{Path.GetFileName(file)}' is empty or invalid JSON.");
            ValidateItems(items, Path.GetFileName(file));
            allItems.AddRange(items);
        }

        return await SeedItemsAsync(context, allItems, files.Length, logger, cancellationToken);
    }

    public static async Task<QuestionSeedSummary> SeedItemsAsync(
        ApplicationDbContext context,
        IReadOnlyList<QuestionSeedItem> items,
        int filesProcessed = 1,
        ILogger? logger = null,
        CancellationToken cancellationToken = default)
    {
        ValidateUniqueKeys(items);

        var categoriesSeeded = 0;
        var categoriesSkipped = 0;
        var categoriesCreated = 0;
        var topicsCreated = 0;
        var questionsInserted = 0;
        var questionsSkipped = 0;
        var examplesInserted = 0;
        var referencesInserted = 0;

        // Group all items by Category so multiple files for the same category are seeded atomically together.
        var groups = items.GroupBy(i => i.Category.Trim(), StringComparer.OrdinalIgnoreCase);

        foreach (var group in groups)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var categoryName = group.Key;
            var groupItems = group.ToList();

            var strategy = context.Database.CreateExecutionStrategy();
            var result = await strategy.ExecuteAsync(async () =>
            {
                await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

                if (context.Database.IsSqlServer())
                {
                    await context.Database.ExecuteSqlRawAsync(
                        "EXEC sp_getapplock @Resource = 'Interviewify_QuestionSeeder', @LockOwner = 'Transaction', @LockMode = 'Exclusive';",
                        cancellationToken);
                }

                var existingCategories = await context.Categories.ToListAsync(cancellationToken);
                var category = existingCategories.FirstOrDefault(c => string.Equals(c.Name, categoryName, StringComparison.OrdinalIgnoreCase));

                if (category != null && await context.Questions.AnyAsync(q => q.CategoryId == category.Id, cancellationToken))
                {
                    await transaction.CommitAsync(cancellationToken);
                    logger?.LogInformation("Skipping category '{Category}': already contains questions.", category.Name);
                    return (Seeded: false, CatCreated: 0, TopCreated: 0, QInserted: 0, QSkipped: groupItems.Count, ExInserted: 0, RefInserted: 0);
                }

                var catCreated = 0;
                if (category == null)
                {
                    var maxCatOrder = existingCategories.Select(c => c.DisplayOrder).DefaultIfEmpty(0).Max();
                    category = new Category
                    {
                        Name = categoryName,
                        IsActive = true,
                        DisplayOrder = maxCatOrder + 1,
                    };
                    context.Categories.Add(category);
                    await context.SaveChangesAsync(cancellationToken);
                    catCreated = 1;
                }

                var existingTopics = await context.SubCategories
                    .Where(t => t.CategoryId == category.Id)
                    .ToListAsync(cancellationToken);
                var topicByName = existingTopics.ToDictionary(t => t.Name.ToUpperInvariant());
                var nextTopicOrder = existingTopics.Select(t => t.DisplayOrder).DefaultIfEmpty(0).Max();

                var topCreated = 0;
                var exInserted = 0;
                var refInserted = 0;

                foreach (var item in groupItems)
                {
                    var topicKey = item.Topic.Trim().ToUpperInvariant();
                    if (!topicByName.TryGetValue(topicKey, out var topic))
                    {
                        topic = new SubCategory
                        {
                            Name = item.Topic.Trim(),
                            CategoryId = category.Id,
                            DisplayOrder = ++nextTopicOrder,
                        };
                        context.SubCategories.Add(topic);
                        await context.SaveChangesAsync(cancellationToken);
                        topicByName[topicKey] = topic;
                        topCreated++;
                    }

                    var level = Enum.TryParse<QuestionLevel>(item.Level, ignoreCase: true, out var parsedLevel)
                        ? parsedLevel
                        : QuestionLevel.Junior;

                    var question = new Question
                    {
                        Title = item.SeedKey,
                        TitleAr = item.TitleAr,
                        Answer = string.Empty,
                        AnswerAr = item.AnswerAr,
                        CategoryId = category.Id,
                        SubCategoryId = topic.Id,
                        Level = level,
                        // Draft unless the file records the owner's approval to publish.
                        IsActive = item.IsActive,
                        DisplayOrder = item.DisplayOrder,
                        Examples = (item.Examples ?? []).Select((ex, idx) => new QuestionExample
                        {
                            Title = ex.Title.Trim(),
                            Explanation = ex.Explanation.Trim(),
                            Code = string.IsNullOrWhiteSpace(ex.Code) ? null : ex.Code,
                            Language = string.IsNullOrWhiteSpace(ex.Language) ? null : ex.Language.Trim(),
                            Type = Enum.TryParse<QuestionExampleType>(ex.Type, out var t) ? t : QuestionExampleType.PracticalExample,
                            DisplayOrder = ex.DisplayOrder > 0 ? ex.DisplayOrder : idx + 1,
                        }).ToList(),
                        References = (item.References ?? []).Select((r, idx) => new QuestionReference
                        {
                            Title = r.Title.Trim(),
                            Url = r.Url.Trim(),
                            DisplayOrder = r.DisplayOrder > 0 ? r.DisplayOrder : idx + 1,
                        }).ToList(),
                    };

                    context.Questions.Add(question);
                    exInserted += question.Examples.Count;
                    refInserted += question.References.Count;
                }

                await context.SaveChangesAsync(cancellationToken);
                await transaction.CommitAsync(cancellationToken);

                logger?.LogInformation(
                    "Seeded category '{Category}': {Questions} questions, {Examples} examples, {References} references.",
                    category.Name, groupItems.Count, exInserted, refInserted);

                return (Seeded: true, CatCreated: catCreated, TopCreated: topCreated, QInserted: groupItems.Count, QSkipped: 0, ExInserted: exInserted, RefInserted: refInserted);
            });

            if (result.Seeded) categoriesSeeded++; else categoriesSkipped++;
            categoriesCreated += result.CatCreated;
            topicsCreated += result.TopCreated;
            questionsInserted += result.QInserted;
            questionsSkipped += result.QSkipped;
            examplesInserted += result.ExInserted;
            referencesInserted += result.RefInserted;
        }

        return new QuestionSeedSummary(
            filesProcessed,
            categoriesSeeded,
            categoriesSkipped,
            categoriesCreated,
            topicsCreated,
            questionsInserted,
            questionsSkipped,
            examplesInserted,
            referencesInserted);
    }

    public static void ValidateItems(IEnumerable<QuestionSeedItem> items, string sourceName = "seed")
    {
        foreach (var item in items)
        {
            if (string.IsNullOrWhiteSpace(item.SeedKey))
                throw new InvalidOperationException($"[{sourceName}] SeedKey is required.");
            if (string.IsNullOrWhiteSpace(item.Category))
                throw new InvalidOperationException($"[{sourceName}] Category is required for '{item.SeedKey}'.");
            if (string.IsNullOrWhiteSpace(item.Topic))
                throw new InvalidOperationException($"[{sourceName}] Topic is required for '{item.SeedKey}'.");
            if (string.IsNullOrWhiteSpace(item.TitleAr))
                throw new InvalidOperationException($"[{sourceName}] TitleAr is required for '{item.SeedKey}'.");
            if (string.IsNullOrWhiteSpace(item.AnswerAr))
                throw new InvalidOperationException($"[{sourceName}] AnswerAr is required for '{item.SeedKey}'.");
            if (!Enum.TryParse<QuestionLevel>(item.Level, ignoreCase: true, out _))
                throw new InvalidOperationException($"[{sourceName}] Invalid Level '{item.Level}' for '{item.SeedKey}'.");

            foreach (var r in item.References ?? [])
            {
                if (!Uri.TryCreate(r.Url, UriKind.Absolute, out var uri)
                    || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
                {
                    throw new InvalidOperationException($"[{sourceName}] Invalid reference URL '{r.Url}' for '{item.SeedKey}'.");
                }
            }
        }
    }

    private static void ValidateUniqueKeys(IEnumerable<QuestionSeedItem> items)
    {
        var seen = new HashSet<string>(StringComparer.Ordinal);
        foreach (var item in items)
        {
            if (!seen.Add(item.SeedKey))
                throw new InvalidOperationException($"Duplicate SeedKey '{item.SeedKey}' detected in seed data.");
        }
    }
}
