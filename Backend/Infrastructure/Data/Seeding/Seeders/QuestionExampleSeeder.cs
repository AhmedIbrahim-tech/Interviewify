using System.Text.Json;
using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data.Seeding.Seeders;

/// <summary>
/// Standalone example enrichment seeder. Matches existing questions by title
/// and never overwrites curated examples on subsequent runs.
/// </summary>
public static class QuestionExampleSeeder
{
    public static string DefaultExamplesPath =>
        Path.Combine(AppContext.BaseDirectory, "Data", "Seeding", "SeedData", "Examples", "QuestionExamples.seed.json");

    public static async Task<int> SeedAsync(
        ApplicationDbContext context,
        CancellationToken cancellationToken = default)
    {
        List<Sample> samples;
        if (File.Exists(DefaultExamplesPath))
        {
            await using var fileStream = File.OpenRead(DefaultExamplesPath);
            samples = await JsonSerializer.DeserializeAsync<List<Sample>>(fileStream, cancellationToken: cancellationToken)
                ?? throw new InvalidOperationException("Question example seed file is invalid.");
        }
        else
        {
            using var stream = typeof(QuestionExampleSeeder).Assembly.GetManifestResourceStream(
                "Infrastructure.Data.Seeding.SeedData.Examples.QuestionExamples.seed.json")
                ?? throw new InvalidOperationException("Question example seed resource is missing.");
            samples = await JsonSerializer.DeserializeAsync<List<Sample>>(stream, cancellationToken: cancellationToken)
                ?? throw new InvalidOperationException("Question example seed resource is invalid.");
        }

        var questions = await context.Questions.Include(q => q.Examples).ToListAsync(cancellationToken);
        var added = 0;
        foreach (var question in questions)
        {
            // Existing curated content belongs to the owner and is never overwritten on startup.
            if (question.Examples.Count != 0) continue;
            foreach (var sample in samples.Where(s => s.QuestionTitle == question.Title))
            {
                question.Examples.Add(new QuestionExample
                {
                    Title = sample.Title,
                    Explanation = sample.Explanation,
                    Code = sample.Code,
                    Language = sample.Language,
                    Type = sample.Type,
                    DisplayOrder = sample.DisplayOrder
                });
                added++;
            }
        }
        if (added != 0) await context.SaveChangesAsync(cancellationToken);
        return added;
    }

    private sealed record Sample(string QuestionTitle, string Title, string Explanation,
        string? Code, string? Language, QuestionExampleType Type, int DisplayOrder);
}
