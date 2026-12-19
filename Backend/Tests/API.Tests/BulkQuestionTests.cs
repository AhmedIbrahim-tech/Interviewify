using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Text.Json.Nodes;

namespace API.Tests;

public sealed class BulkQuestionTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private const string Publish = "/api/questions/bulk/publish";
    private const string Unpublish = "/api/questions/bulk/unpublish";
    private const string Delete = "/api/questions/bulk/delete";
    private const string Level = "/api/questions/bulk/level";
    private const string Topic = "/api/questions/bulk/topic";
    private const string Move = "/api/questions/bulk/move";

    private async Task<(int CategoryId, int ModuleId)> NewModuleAsync(string name)
    {
        var category = await api.Admin.Data(HttpMethod.Post, "/api/categories", new { name, description = "وصف", displayOrder = 60 }, HttpStatusCode.Created);
        return (category.Number("id"), await AddModuleAsync(category.Number("id"), $"{name} module"));
    }

    private async Task<int> AddModuleAsync(int categoryId, string name) =>
        (await api.Admin.Data(HttpMethod.Post, "/api/subcategories", new { name, categoryId, displayOrder = 1 }, HttpStatusCode.Created)).Number("id");

    private async Task<int> NewQuestionAsync(int categoryId, int moduleId, string title, bool isActive) =>
        (await api.Admin.Data(HttpMethod.Post, "/api/questions", new
        {
            titleAr = title, answerAr = "إجابة", categoryId, subCategoryId = moduleId, level = "Junior", isActive,
            examples = new[] { new { title = "مثال", explanation = "شرح", type = "PracticalExample", displayOrder = 1 } },
            references = new[] { new { title = "Docs", url = "https://learn.microsoft.com/", displayOrder = 1 } },
        }, HttpStatusCode.Created)).Number("id");

    private Task<JsonNode> Run(string url, object body) => api.Admin.Data(HttpMethod.Post, url, body);

    private Task<List<(bool IsActive, string Level, int CategoryId, int SubCategoryId)>> Rows(params int[] ids) =>
        api.WithDbAsync(async db => (await db.Questions.AsNoTracking().Where(q => ids.Contains(q.Id)).OrderBy(q => q.Id).ToListAsync())
            .Select(q => (q.IsActive, q.Level.ToString()!, q.CategoryId, q.SubCategoryId)).ToList());

    private static void AssertCounts(JsonNode data, int affected, int unchanged)
    {
        Assert.Equal(affected, data.Number("affected"));
        Assert.Equal(unchanged, data.Number("unchanged"));
    }

    [Fact]
    public async Task Publishing_and_unpublishing_skip_unchanged_records_and_drive_visibility_and_counts()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Bulk status");
        var draft = await NewQuestionAsync(categoryId, moduleId, "مسودة أولى", isActive: false);
        var published = await NewQuestionAsync(categoryId, moduleId, "منشور أول", isActive: true);
        var ids = new[] { draft, published, draft };
        var before = await api.Admin.Data(HttpMethod.Get, "/api/questions/status-counts");
        var staleVersion = (await api.Admin.Data(HttpMethod.Get, $"/api/questions/{draft}")).Text("version");

        AssertCounts(await Run(Publish, new { ids }), affected: 1, unchanged: 1);
        AssertCounts(await Run(Publish, new { ids }), affected: 0, unchanged: 2);
        var after = await api.Admin.Data(HttpMethod.Get, "/api/questions/status-counts");
        Assert.Equal(before.Number("published") + 1, after.Number("published"));
        Assert.Equal(before.Number("drafts") - 1, after.Number("drafts"));
        await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/{draft}");

        // An editor opened before the bulk change cannot silently overwrite it.
        await api.Admin.Fails(HttpMethod.Put, $"/api/questions/{draft}", HttpStatusCode.Conflict, "stale_data", new { titleAr = "قديم", version = staleVersion });

        AssertCounts(await Run(Unpublish, new { ids }), affected: 2, unchanged: 0);
        await api.Anonymous.Fails(HttpMethod.Get, $"/api/questions/{draft}", HttpStatusCode.NotFound, "not_found");
        Assert.Equal(0, (await api.Anonymous.Data(HttpMethod.Get, $"/api/questions?subCategoryId={moduleId}")).Number("totalCount"));
    }

    [Fact]
    public async Task Level_topic_and_category_changes_are_validated_and_applied()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Bulk move");
        var sibling = await AddModuleAsync(categoryId, "Bulk move sibling");
        var (otherCategory, otherModule) = await NewModuleAsync("Bulk move other");
        var ids = new[]
        {
            await NewQuestionAsync(categoryId, moduleId, "الأول", isActive: false),
            await NewQuestionAsync(categoryId, sibling, "الثاني", isActive: true),
        };

        AssertCounts(await Run(Level, new { ids, level = "Expert" }), 2, 0);
        AssertCounts(await Run(Level, new { ids, level = "Expert" }), 0, 2);
        await api.Admin.Fails(HttpMethod.Post, Level, HttpStatusCode.BadRequest, "validation_failed", new { ids });
        await api.Admin.Fails(HttpMethod.Post, Level, HttpStatusCode.BadRequest, "validation_failed", new { ids, level = 99 });

        AssertCounts(await Run(Topic, new { ids, subCategoryId = sibling }), 1, 1);
        Assert.All(await Rows(ids), r => Assert.Equal((categoryId, sibling), (r.CategoryId, r.SubCategoryId)));
        await api.Admin.Fails(HttpMethod.Post, Topic, HttpStatusCode.BadRequest, "validation_failed", new { ids, subCategoryId = otherModule });
        await api.Admin.Fails(HttpMethod.Post, Topic, HttpStatusCode.BadRequest, "validation_failed", new { ids, subCategoryId = 999999 });
        await api.Admin.Fails(HttpMethod.Post, Move, HttpStatusCode.BadRequest, "validation_failed", new { ids, categoryId, subCategoryId = otherModule });
        Assert.All(await Rows(ids), r => Assert.Equal((categoryId, sibling), (r.CategoryId, r.SubCategoryId)));

        AssertCounts(await Run(Move, new { ids, categoryId = otherCategory, subCategoryId = otherModule }), 2, 0);
        Assert.All(await Rows(ids), r => Assert.Equal((otherCategory, otherModule), (r.CategoryId, r.SubCategoryId)));
    }

    [Fact]
    public async Task Deleting_is_all_or_nothing_and_leaves_no_orphans()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Bulk delete");
        var ids = new[]
        {
            await NewQuestionAsync(categoryId, moduleId, "يحذف 1", isActive: true),
            await NewQuestionAsync(categoryId, moduleId, "يحذف 2", isActive: false),
        };

        // One unknown id (never existed, or deleted by someone else meanwhile) stops the whole operation.
        foreach (var url in new[] { Delete, Publish, Unpublish })
            await api.Admin.Fails(HttpMethod.Post, url, HttpStatusCode.NotFound, "not_found", new { ids = new[] { ids[0], ids[1], 999999 } });
        Assert.Equal([true, false], (await Rows(ids)).Select(r => r.IsActive));

        foreach (var body in new object[] { new { ids = Array.Empty<int>() }, new { }, new { ids = Enumerable.Range(1, 5001) } })
            await api.Admin.Fails(HttpMethod.Post, Delete, HttpStatusCode.BadRequest, "validation_failed", body);

        AssertCounts(await Run(Delete, new { ids }), 2, 0);
        Assert.Empty(await Rows(ids));
        Assert.Equal(0, await api.WithDbAsync(db => db.QuestionExamples.CountAsync(e => ids.Contains(e.QuestionId))));
        Assert.Equal(0, await api.WithDbAsync(db => db.QuestionReferences.CountAsync(r => ids.Contains(r.QuestionId))));
        await api.Admin.Fails(HttpMethod.Post, Delete, HttpStatusCode.NotFound, "not_found", new { ids });
    }

    [Fact]
    public async Task A_failure_inside_the_transaction_rolls_everything_back()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Bulk rollback");
        var ids = new[]
        {
            await NewQuestionAsync(categoryId, moduleId, "سليم", isActive: false),
            await NewQuestionAsync(categoryId, moduleId, "bulk-boom", isActive: false),
        };
        await api.WithDbAsync(db => db.Database.ExecuteSqlRawAsync("""
            CREATE TRIGGER TR_Test_BulkBoom ON Questions AFTER UPDATE AS
            IF EXISTS (SELECT 1 FROM inserted WHERE TitleAr = 'bulk-boom' AND IsActive = 1) THROW 50000, 'boom', 1;
            """));
        try
        {
            await api.Admin.Fails(HttpMethod.Post, Publish, HttpStatusCode.InternalServerError, "server_error", new { ids });
            Assert.All(await Rows(ids), r => Assert.False(r.IsActive));
        }
        finally
        {
            await api.WithDbAsync(db => db.Database.ExecuteSqlRawAsync("DROP TRIGGER TR_Test_BulkBoom"));
        }
    }

    [Fact]
    public async Task Selecting_all_results_uses_the_list_filters_across_pages()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Bulk selection");
        var drafts = new List<int>();
        for (var i = 0; i < 12; i++) drafts.Add(await NewQuestionAsync(categoryId, moduleId, $"تحديد {i}", isActive: false));
        var published = await NewQuestionAsync(categoryId, moduleId, "تحديد منشور", isActive: true);

        async Task<int[]> Selection(string query) =>
            (await api.Admin.Data(HttpMethod.Get, "/api/questions/selection?" + query)).AsArray().Select(n => n!.Number("id")).ToArray();

        Assert.Equal(drafts, await Selection($"categoryId={categoryId}&isActive=false&pageSize=10&page=2"));
        Assert.Equal([published], await Selection($"subCategoryId={moduleId}&search=منشور"));
        Assert.Empty(await Selection($"subCategoryId={moduleId}&level=4"));
        var all = await api.Admin.Data(HttpMethod.Get, $"/api/questions/selection?categoryId={categoryId}");
        Assert.All(all.AsArray(), n => Assert.Equal(categoryId, n!.Number("categoryId")));
    }

    [Fact]
    public async Task Bulk_endpoints_are_for_admins_only()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Bulk auth");
        var id = await NewQuestionAsync(categoryId, moduleId, "محمي", isActive: false);
        var body = new { ids = new[] { id }, level = "Senior", categoryId, subCategoryId = moduleId };

        foreach (var (client, status) in new[] { (api.Anonymous, HttpStatusCode.Unauthorized), (api.Reader, HttpStatusCode.Forbidden) })
        {
            foreach (var url in new[] { Publish, Unpublish, Delete, Level, Topic, Move })
                Assert.Equal(status, (await client.Send(HttpMethod.Post, url, body)).Status);
            Assert.Equal(status, (await client.Send(HttpMethod.Get, "/api/questions/selection")).Status);
        }
        Assert.Equal([false], (await Rows(id)).Select(r => r.IsActive));
    }
}
