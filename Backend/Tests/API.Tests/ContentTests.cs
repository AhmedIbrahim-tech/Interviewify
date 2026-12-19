using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Text.Json.Nodes;

namespace API.Tests;

public sealed class ContentTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private async Task<(int CategoryId, int ModuleId)> NewModuleAsync(string name)
    {
        var category = await api.Admin.Data(HttpMethod.Post, "/api/categories", new { name, description = "وصف", displayOrder = 50 }, HttpStatusCode.Created);
        var module = await api.Admin.Data(HttpMethod.Post, "/api/subcategories",
            new { name = $"{name} module", categoryId = category.Number("id"), displayOrder = 3 }, HttpStatusCode.Created);
        return (category.Number("id"), module.Number("id"));
    }

    private async Task<JsonNode> NewQuestionAsync(int categoryId, int moduleId, string title, bool isActive = true) =>
        await api.Admin.Data(HttpMethod.Post, "/api/questions", new
        {
            title, titleAr = $"ما هي الواجهة؟ {title}", answer = "An interface.", answerAr = "إنها `interface`.",
            categoryId, subCategoryId = moduleId, level = "Senior", isActive
        }, HttpStatusCode.Created);

    [Fact]
    public async Task A_partial_update_never_erases_what_it_does_not_mention()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Partial");
        var created = await NewQuestionAsync(categoryId, moduleId, "Partial update");
        var url = $"/api/questions/{created.Number("id")}";

        await api.Admin.Data(HttpMethod.Put, url, new { titleAr = "عنوان معدل" });
        var saved = await api.Admin.Data(HttpMethod.Get, url);
        Assert.Null(saved["title"]);
        Assert.Equal("عنوان معدل", saved.Text("titleAr"));
        Assert.Null(saved["answer"]);
        Assert.Equal("An interface.", await api.WithDbAsync(db => db.Questions.Where(q => q.Id == created.Number("id")).Select(q => q.Answer).SingleAsync()));
        Assert.Equal("إنها `interface`.", saved.Text("answerAr"));
        Assert.Equal("Senior", saved.Text("level"));
        Assert.True(saved["isActive"]!.GetValue<bool>());
        Assert.Equal(moduleId, saved.Number("subCategoryId"));

        // An empty string is an intentional clearing.
        var cleared = await api.Admin.Data(HttpMethod.Put, url, new { title = "Renamed", answerAr = "", titleAr = "عنوان جديد", level = "Fresh", isActive = false });
        Assert.Null(cleared["answerAr"]);
        Assert.Null(cleared["answer"]);
        Assert.Equal("عنوان جديد", cleared.Text("titleAr"));
        Assert.False(cleared["isActive"]!.GetValue<bool>());
    }

    [Fact]
    public async Task A_stale_or_invalid_update_changes_nothing()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Stale");
        var (_, otherModule) = await NewModuleAsync("Stale other");
        var created = await NewQuestionAsync(categoryId, moduleId, "Concurrent");
        var url = $"/api/questions/{created.Number("id")}";
        var version = created.Text("version");

        await api.Admin.Data(HttpMethod.Put, url, new { titleAr = "المحرر الأول", version });
        await api.Admin.Fails(HttpMethod.Put, url, HttpStatusCode.Conflict, "stale_data", new { titleAr = "المحرر الثاني", version });

        var wrongModule = await api.Admin.Fails(HttpMethod.Put, url, HttpStatusCode.BadRequest, "validation_failed",
            new { title = "Moved", subCategoryId = otherModule });
        Assert.True(wrongModule.HasValidationError("subCategoryId"));
        await api.Admin.Fails(HttpMethod.Put, url, HttpStatusCode.BadRequest, "validation_failed", new { titleAr = "" });
        await api.Admin.Fails(HttpMethod.Put, "/api/questions/999999", HttpStatusCode.NotFound, "not_found", new { title = "x" });

        Assert.Equal("المحرر الأول", (await api.Admin.Data(HttpMethod.Get, url)).Text("titleAr"));
    }

    [Fact]
    public async Task Drafts_are_invisible_to_the_public_until_published()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Drafts");
        var draft = await NewQuestionAsync(categoryId, moduleId, "Hidden draft", isActive: false);
        var id = draft.Number("id");

        foreach (var client in new[] { api.Anonymous, api.Reader })
        {
            await client.Fails(HttpMethod.Get, $"/api/questions/{id}", HttpStatusCode.NotFound, "not_found");
            foreach (var query in new[] { $"?subCategoryId={moduleId}", $"?ids={id}", "?search=Hidden", $"?subCategoryId={moduleId}&isActive=false" })
                Assert.Equal(0, (await client.Data(HttpMethod.Get, "/api/questions" + query)).Number("totalCount"));
            Assert.Empty((await client.Data(HttpMethod.Get, $"/api/questions/by-subcategory/{moduleId}")).AsArray());
            Assert.Empty((await client.Data(HttpMethod.Get, $"/api/questions/by-category/{categoryId}")).AsArray());
        }
        Assert.Equal(1, (await api.Admin.Data(HttpMethod.Get, $"/api/questions?subCategoryId={moduleId}&isActive=false")).Number("totalCount"));

        await api.Admin.Data(HttpMethod.Patch, $"/api/questions/{id}/toggle-status");
        await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/{id}");
        await api.Admin.Data(HttpMethod.Patch, $"/api/questions/{id}/toggle-status");
        await api.Anonymous.Fails(HttpMethod.Get, $"/api/questions/{id}", HttpStatusCode.NotFound, "not_found");
    }

    [Fact]
    public async Task Questions_in_a_hidden_category_are_left_out_of_public_lists()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Hidden category");
        await NewQuestionAsync(categoryId, moduleId, "In a hidden category");
        await api.Admin.Data(HttpMethod.Patch, $"/api/categories/{categoryId}/toggle-status");
        var list = $"/api/questions?subCategoryId={moduleId}";

        Assert.Equal(0, (await api.Anonymous.Data(HttpMethod.Get, list)).Number("totalCount"));
        Assert.Equal(0, (await api.Reader.Data(HttpMethod.Get, list + "&publicOnly=false")).Number("totalCount"));
        Assert.Equal(0, (await api.Admin.Data(HttpMethod.Get, list + "&publicOnly=true")).Number("totalCount"));
        Assert.Equal(1, (await api.Admin.Data(HttpMethod.Get, list)).Number("totalCount"));
    }

    [Fact]
    public async Task Filtering_search_sorting_and_paging_happen_in_the_database()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Paging");
        foreach (var letter in new[] { "gamma", "alpha", "epsilon", "beta", "delta" })
            await NewQuestionAsync(categoryId, moduleId, $"Paging {letter}");

        var scope = $"/api/questions?subCategoryId={moduleId}";
        var first = await api.Anonymous.Data(HttpMethod.Get, $"{scope}&pageSize=2&sortBy=Title&sortDescending=false");
        var third = await api.Anonymous.Data(HttpMethod.Get, $"{scope}&pageSize=2&page=3&sortBy=Title&sortDescending=false");
        Assert.Equal(5, first.Number("totalCount"));
        Assert.Equal(3, first.Number("totalPages"));
        Assert.Single(third["items"]!.AsArray());

        var ids = new HashSet<int>();
        for (var page = 1; page <= 3; page++)
            foreach (var item in (await api.Anonymous.Data(HttpMethod.Get, $"{scope}&pageSize=2&page={page}&sortBy=Level"))["items"]!.AsArray())
                Assert.True(ids.Add(item!.Number("id")), "a row appeared on two pages");
        Assert.Equal(5, ids.Count);

        Assert.Equal(1, (await api.Anonymous.Data(HttpMethod.Get, $"{scope}&search=paging%20alpha")).Number("totalCount"));
        // Arabic folding: hamza, teh marbuta and backticks do not matter.
        Assert.Equal(5, (await api.Anonymous.Data(HttpMethod.Get, $"{scope}&search={Uri.EscapeDataString("الواجهه انها interface")}")).Number("totalCount"));
        Assert.Equal(0, (await api.Anonymous.Data(HttpMethod.Get, $"{scope}&search=zzz")).Number("totalCount"));
        Assert.Equal(0, (await api.Anonymous.Data(HttpMethod.Get, $"{scope}&level=Fresh")).Number("totalCount"));
        Assert.Equal(5, (await api.Anonymous.Data(HttpMethod.Get, $"{scope}&level=Senior")).Number("totalCount"));
        Assert.Empty((await api.Anonymous.Data(HttpMethod.Get, $"{scope}&page=2000000000&pageSize=100"))["items"]!.AsArray());

        var list = first["items"]![0]!;
        Assert.Null(list["answer"]);
        var withAnswers = await api.Anonymous.Data(HttpMethod.Get, $"{scope}&includeAnswers=true");
        Assert.Null(withAnswers["items"]![0]!["answer"]);
        Assert.Equal("إنها `interface`.", withAnswers["items"]![0]!.Text("answerAr"));
    }

    [Theory]
    [InlineData("/api/questions?pageSize=101")]
    [InlineData("/api/questions?pageSize=0")]
    [InlineData("/api/questions?page=0")]
    [InlineData("/api/questions?sortBy=answer")]
    [InlineData("/api/questions?sortBy=99")]
    [InlineData("/api/questions?level=abc")]
    [InlineData("/api/categories/paged?sortBy=nope")]
    [InlineData("/api/subcategories/paged?pageSize=500")]
    public async Task Invalid_query_parameters_are_400(string url) =>
        await api.Anonymous.Fails(HttpMethod.Get, url, HttpStatusCode.BadRequest, "validation_failed");

    [Fact]
    public async Task Updating_a_category_keeps_its_modules_and_parents_with_children_cannot_be_deleted()
    {
        var (categoryId, moduleId) = await NewModuleAsync("Keep");
        var question = await NewQuestionAsync(categoryId, moduleId, "Keep me");

        var updated = await api.Admin.Data(HttpMethod.Put, $"/api/categories/{categoryId}", new { name = "Kept" });
        Assert.Equal("وصف", updated.Text("description"));
        Assert.Equal(50, updated.Number("displayOrder"));
        Assert.True(updated["isActive"]!.GetValue<bool>());
        var module = updated["subCategories"]![0]!;
        Assert.Equal("Keep module", module.Text("name"));

        var renamed = await api.Admin.Data(HttpMethod.Put, $"/api/subcategories/{moduleId}", new { name = "Renamed module" });
        Assert.Equal(3, renamed.Number("displayOrder"));

        await api.Admin.Fails(HttpMethod.Delete, $"/api/categories/{categoryId}", HttpStatusCode.Conflict, "conflict");
        await api.Admin.Fails(HttpMethod.Delete, $"/api/subcategories/{moduleId}", HttpStatusCode.Conflict, "conflict");
        await api.Admin.Data(HttpMethod.Get, $"/api/questions/{question.Number("id")}");

        await api.Admin.Fails(HttpMethod.Post, "/api/subcategories", HttpStatusCode.BadRequest, "validation_failed", new { name = "Orphan", categoryId = 999999 });
        await api.Admin.Fails(HttpMethod.Post, "/api/categories", HttpStatusCode.BadRequest, "validation_failed", new { name = "" });

        var found = await api.Admin.Data(HttpMethod.Get, "/api/categories/paged?search=Kept&pageSize=5");
        Assert.Equal(1, found.Number("totalCount"));
        var modules = await api.Admin.Data(HttpMethod.Get, $"/api/subcategories/paged?categoryId={categoryId}&sortBy=Name");
        Assert.Equal(1, modules.Number("totalCount"));
    }

    [Fact]
    public async Task Sample_drafts_are_added_once_and_never_published()
    {
        var before = await api.WithDbAsync(db => db.Questions.CountAsync(q => q.IsActive));
        var (added, _) = await DraftQuestionSeeder.SeedAsync(api.Services);
        var (again, skipped) = await DraftQuestionSeeder.SeedAsync(api.Services);

        Assert.True(added > 0);
        Assert.Equal(0, again);
        Assert.Equal(added, skipped);
        Assert.Equal(before, await api.WithDbAsync(db => db.Questions.CountAsync(q => q.IsActive)));
    }

    [Fact]
    public async Task Published_question_in_hidden_category_is_404_to_visitors()
    {
        var (categoryId, moduleId) = await NewModuleAsync("HiddenCat");
        var question = await NewQuestionAsync(categoryId, moduleId, "Published in hidden category");
        var qId = question.Number("id");

        await api.Admin.Data(HttpMethod.Put, $"/api/categories/{categoryId}", new { name = "HiddenCat", isActive = false });

        await api.Anonymous.Fails(HttpMethod.Get, $"/api/questions/{qId}", HttpStatusCode.NotFound, "not_found");
        await api.Reader.Fails(HttpMethod.Get, $"/api/questions/{qId}", HttpStatusCode.NotFound, "not_found");
        var adminView = await api.Admin.Data(HttpMethod.Get, $"/api/questions/{qId}");
        Assert.Equal(qId, adminView.Number("id"));
    }
}
