using Domain.Entities;
using Infrastructure.Data.Seeding.Seeders;
using Microsoft.EntityFrameworkCore;

namespace API.Tests;

public sealed class QuestionSeederTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    [Fact]
    public void Build_output_contains_question_and_example_seed_files()
    {
        Assert.True(Directory.Exists(QuestionSeeder.DefaultQuestionsDirectory));
        Assert.True(File.Exists(Path.Combine(QuestionSeeder.DefaultQuestionsDirectory, "Angular.seed.json")));
        Assert.True(File.Exists(QuestionExampleSeeder.DefaultExamplesPath));
    }

    [Fact]
    public void ValidateItems_rejects_invalid_urls_levels_and_duplicate_keys()
    {
        var badUrl = new QuestionSeedItem("k1", "Cat", "Top", "عنوان", "إجابة", "Junior", false, null, null,
            [new("Ref", "javascript:alert(1)", 1)]);
        Assert.Throws<InvalidOperationException>(() => QuestionSeeder.ValidateItems([badUrl]));

        var badLevel = new QuestionSeedItem("k2", "Cat", "Top", "عنوان", "إجابة", "Impossible", false, null, null, null);
        Assert.Throws<InvalidOperationException>(() => QuestionSeeder.ValidateItems([badLevel]));
    }

    [Fact]
    public async Task Development_startup_seeds_the_60_angular_questions_published_and_in_order_without_duplicates()
    {
        var angularCount = await api.WithDbAsync(db =>
            db.Questions.CountAsync(q => q.Category.Name == "Angular"));
        var angularPublished = await api.WithDbAsync(db =>
            db.Questions.CountAsync(q => q.Category.Name == "Angular" && q.IsActive));

        var positions = await api.WithDbAsync(db =>
            db.Questions.Where(q => q.Category.Name == "Angular").OrderBy(q => q.DisplayOrder).Select(q => q.DisplayOrder!.Value).ToListAsync());

        Assert.Equal(60, angularCount);
        Assert.Equal(60, angularPublished);
        Assert.Equal(Enumerable.Range(1, 60), positions);

        // Repeated run skips the entire Angular category
        var repeat = await api.WithDbAsync(db => QuestionSeeder.SeedFromDirectoryAsync(db));
        Assert.Equal(0, repeat.QuestionsInserted);
        Assert.Equal(1, repeat.CategoriesSkipped);
    }

    [Fact]
    public async Task Category_based_seeder_skips_categories_with_questions_and_seeds_empty_or_multi_file_categories()
    {
        var tempDir = Path.Combine(Path.GetTempPath(), $"iv-seed-{Guid.NewGuid():N}");
        Directory.CreateDirectory(tempDir);
        try
        {
            // 1. Pre-create an empty category "Go" and a Draft-only category "Rust"
            await api.WithDbAsync(async db =>
            {
                db.Categories.Add(new Category { Name = "Go", IsActive = true, DisplayOrder = 50 });
                var rust = new Category { Name = "Rust", IsActive = true, DisplayOrder = 51 };
                db.Categories.Add(rust);
                await db.SaveChangesAsync();

                var topic = new SubCategory { Name = "Ownership", CategoryId = rust.Id, DisplayOrder = 1 };
                db.SubCategories.Add(topic);
                await db.SaveChangesAsync();

                db.Questions.Add(new Question
                {
                    Title = "rust-existing-draft",
                    TitleAr = "سؤال Rust محفوظ",
                    AnswerAr = "إجابة محفوظة",
                    CategoryId = rust.Id,
                    SubCategoryId = topic.Id,
                    IsActive = false,
                });
                return await db.SaveChangesAsync();
            });

            // Multi-file category "React" + empty existing "Go" + non-empty Draft-only "Rust"
            await File.WriteAllTextAsync(Path.Combine(tempDir, "React.part1.seed.json"), """
            [
              {
                "SeedKey": "react-01",
                "Category": "React",
                "Topic": "Hooks",
                "TitleAr": "ما هو useState؟",
                "AnswerAr": "Hook لإدارة الحالة المحلية.",
                "Level": "Fresh",
                "IsActive": false,
                "SourceAttribution": null,
                "Examples": [{ "Title": "مثال", "Explanation": "شرح", "Code": null, "Language": null, "Type": "PracticalExample", "DisplayOrder": 1 }],
                "References": [{ "Title": "React Docs", "Url": "https://react.dev/reference/react/useState", "DisplayOrder": 1 }]
              }
            ]
            """);

            await File.WriteAllTextAsync(Path.Combine(tempDir, "React.part2.seed.json"), """
            [
              {
                "SeedKey": "react-02",
                "Category": "React",
                "Topic": "Hooks",
                "TitleAr": "ما هو useEffect؟",
                "AnswerAr": "Hook للمؤثرات الجانبية.",
                "Level": "Junior",
                "IsActive": false,
                "SourceAttribution": null,
                "Examples": [{ "Title": "مثال", "Explanation": "شرح", "Code": null, "Language": null, "Type": "PracticalExample", "DisplayOrder": 1 }],
                "References": []
              }
            ]
            """);

            await File.WriteAllTextAsync(Path.Combine(tempDir, "Go.seed.json"), """
            [
              {
                "SeedKey": "go-01",
                "Category": "Go",
                "Topic": "Goroutines",
                "TitleAr": "ما هي Goroutine؟",
                "AnswerAr": "خيط تنفيذ خفيف في Go.",
                "Level": "Junior",
                "IsActive": false,
                "SourceAttribution": null,
                "Examples": [],
                "References": []
              }
            ]
            """);

            await File.WriteAllTextAsync(Path.Combine(tempDir, "Rust.seed.json"), """
            [
              {
                "SeedKey": "rust-new-ignored",
                "Category": "Rust",
                "Topic": "Ownership",
                "TitleAr": "سؤال إضافي يجب تجاهله",
                "AnswerAr": "يجب ألا يُدرج لأن التصنيف يحتوي على سؤال مسودة.",
                "Level": "MidLevel",
                "IsActive": false,
                "SourceAttribution": null,
                "Examples": [],
                "References": []
              }
            ]
            """);

            // Concurrent execution must still seed React (2) and Go (1) once and skip Rust
            var runs = await Task.WhenAll(
                api.WithDbAsync(db => QuestionSeeder.SeedFromDirectoryAsync(db, tempDir)),
                api.WithDbAsync(db => QuestionSeeder.SeedFromDirectoryAsync(db, tempDir)));

            Assert.Equal(3, runs.Sum(r => r.QuestionsInserted));
            Assert.Equal(2, await api.WithDbAsync(db => db.Questions.CountAsync(q => q.Category.Name == "React")));
            Assert.Equal(1, await api.WithDbAsync(db => db.Questions.CountAsync(q => q.Category.Name == "Go")));
            Assert.Equal(1, await api.WithDbAsync(db => db.Questions.CountAsync(q => q.Category.Name == "Rust")));

            // Adding an extra question to React.part2.seed.json later must be ignored because React now has questions
            await File.WriteAllTextAsync(Path.Combine(tempDir, "React.part2.seed.json"), """
            [
              {
                "SeedKey": "react-02",
                "Category": "React",
                "Topic": "Hooks",
                "TitleAr": "ما هو useEffect؟",
                "AnswerAr": "Hook للمؤثرات الجانبية.",
                "Level": "Junior",
                "IsActive": false,
                "SourceAttribution": null,
                "Examples": [],
                "References": []
              },
              {
                "SeedKey": "react-03-ignored",
                "Category": "React",
                "Topic": "Hooks",
                "TitleAr": "سؤال ثالث",
                "AnswerAr": "يجب تجاهله.",
                "Level": "Junior",
                "IsActive": false,
                "SourceAttribution": null,
                "Examples": [],
                "References": []
              }
            ]
            """);

            var afterExtra = await api.WithDbAsync(db => QuestionSeeder.SeedFromDirectoryAsync(db, tempDir));
            Assert.Equal(0, afterExtra.QuestionsInserted);
            Assert.Equal(2, await api.WithDbAsync(db => db.Questions.CountAsync(q => q.Category.Name == "React")));
        }
        finally
        {
            Directory.Delete(tempDir, recursive: true);
        }
    }

    [Fact]
    public async Task Failed_category_import_rolls_back_transaction_completely()
    {
        var items = new List<QuestionSeedItem>
        {
            new("tx-ok-1", "RollbackCat", "Topic1", "سؤال أول", "إجابة", "Fresh", false, null, null, null),
            // Exceeds MaxLength(300) on Reference Title to trigger SQL failure on SaveChanges
            new("tx-bad-2", "RollbackCat", "Topic1", "سؤال ثانٍ", "إجابة", "Fresh", false, null, null,
                [new(new string('x', 500), "https://angular.dev", 1)]),
        };

        await Assert.ThrowsAnyAsync<Exception>(() =>
            api.WithDbAsync(db => QuestionSeeder.SeedItemsAsync(db, items)));

        Assert.Equal(0, await api.WithDbAsync(db => db.Categories.CountAsync(c => c.Name == "RollbackCat")));
        Assert.Equal(0, await api.WithDbAsync(db => db.Questions.CountAsync(q => q.Title == "tx-ok-1")));
    }

    [Fact]
    public async Task Production_environment_does_not_seed_questions()
    {
        var production = new ApiFixture("Production");
        try
        {
            using var client = production.CreateClient();
            Assert.Equal(0, await production.WithDbAsync(db => db.Questions.CountAsync()));
        }
        finally
        {
            await production.DisposeAsync();
        }
    }
}
