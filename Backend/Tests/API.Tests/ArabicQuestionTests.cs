using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace API.Tests;

public sealed class ArabicQuestionTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    [Fact]
    public async Task Arabic_only_creation_and_updates_do_not_require_or_expose_translations()
    {
        var module = await api.WithDbAsync(db => db.SubCategories.FirstAsync());
        var created = await api.Admin.Data(HttpMethod.Post, "/api/questions", new
        {
            titleAr = "كيف نحسب قيمة الطلب؟", answerAr = "نجمع أسعار البنود بعد التحقق من الكميات.",
            categoryId = module.CategoryId, subCategoryId = module.Id, isActive = false
        }, HttpStatusCode.Created);
        var id = created.Number("id");
        Assert.Null(created["title"]);
        Assert.Null(created["answer"]);
        var updated = await api.Admin.Data(HttpMethod.Put, $"/api/questions/{id}", new
        {
            titleAr = "كيف نحسب إجمالي الطلب؟", version = created.Text("version")
        });
        Assert.Equal("كيف نحسب إجمالي الطلب؟", updated.Text("titleAr"));
        Assert.Null(updated["title"]);
        Assert.Null(updated["answer"]);
        await api.Admin.Data(HttpMethod.Patch, $"/api/questions/{id}/toggle-status");
        var visible = await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/{id}");
        Assert.Equal("كيف نحسب إجمالي الطلب؟", visible.Text("titleAr"));
        var found = await api.Anonymous.Data(HttpMethod.Get, "/api/questions?search=" + Uri.EscapeDataString("إجمالي الطلب"));
        Assert.True(found.Number("totalCount") > 0);
    }

    [Fact]
    public async Task Development_examples_cover_seed_questions_and_are_idempotent()
    {
        var before = await api.WithDbAsync(db => db.QuestionExamples.CountAsync());
        Assert.True(before >= 85);
        Assert.Equal(0, await api.WithDbAsync(db => QuestionExampleSeeder.SeedAsync(db)));
        await DraftQuestionSeeder.SeedAsync(api.Services);
        Assert.Equal(0, await api.WithDbAsync(db => db.Questions.CountAsync(q => !q.Examples.Any())));
        var count = await api.WithDbAsync(db => db.QuestionExamples.CountAsync());
        Assert.Equal(0, await api.WithDbAsync(db => QuestionExampleSeeder.SeedAsync(db)));
        Assert.Equal(count, await api.WithDbAsync(db => db.QuestionExamples.CountAsync()));
    }
}
