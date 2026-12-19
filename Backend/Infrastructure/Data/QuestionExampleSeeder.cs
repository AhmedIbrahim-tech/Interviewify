using System.Text.Json;
using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

/// <summary>Development content is matched by question title, never by environment-specific IDs.</summary>
public static class QuestionExampleSeeder
{
    public static async Task<int> SeedAsync(ApplicationDbContext context)
    {
        using var stream = typeof(QuestionExampleSeeder).Assembly.GetManifestResourceStream(
            "Infrastructure.Data.QuestionExamples.seed.json")
            ?? throw new InvalidOperationException("Question example seed resource is missing.");
        var samples = await JsonSerializer.DeserializeAsync<List<Sample>>(stream)
            ?? throw new InvalidOperationException("Question example seed resource is invalid.");
        var questions = await context.Questions.Include(q => q.Examples).ToListAsync();
        var added = 0;
        foreach (var question in questions)
        {
            // Existing curated content belongs to the owner and is never overwritten on startup.
            if (question.Examples.Count != 0) continue;
            foreach (var sample in samples.Where(s => s.QuestionTitle == question.Title))
            {
                question.Examples.Add(new QuestionExample
                {
                    Title = sample.Title, Explanation = sample.Explanation,
                    Code = sample.Code, Language = sample.Language,
                    Type = sample.Type, DisplayOrder = sample.DisplayOrder
                });
                added++;
            }
        }
        if (added != 0) await context.SaveChangesAsync();
        return added;
    }

    private sealed record Sample(string QuestionTitle, string Title, string Explanation,
        string? Code, string? Language, QuestionExampleType Type, int DisplayOrder);
}
