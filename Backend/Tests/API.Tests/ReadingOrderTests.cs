using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Text.Json.Nodes;

namespace API.Tests;

public sealed class ReadingOrderTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private Task<int> AngularAsync() =>
        api.WithDbAsync(db => db.Categories.Where(c => c.Name == "Angular").Select(c => c.Id).SingleAsync());

    private async Task<(int CategoryId, int ModuleId)> NewModuleAsync(string name)
    {
        var category = await api.Admin.Data(HttpMethod.Post, "/api/categories", new { name, description = "وصف", displayOrder = 70 }, HttpStatusCode.Created);
        var module = await api.Admin.Data(HttpMethod.Post, "/api/subcategories",
            new { name = $"{name} module", categoryId = category.Number("id"), displayOrder = 1 }, HttpStatusCode.Created);
        return (category.Number("id"), module.Number("id"));
    }

    private async Task<int> NewQuestionAsync(int categoryId, int moduleId, string title) =>
        (await api.Admin.Data(HttpMethod.Post, "/api/questions",
            new { titleAr = title, answerAr = "إجابة", categoryId, subCategoryId = moduleId, level = "Junior" }, HttpStatusCode.Created)).Number("id");

    private static int[] Positions(JsonNode items) => items.AsArray().Select(q => q!.Number("displayOrder")).ToArray();

    private async Task<int[]> PagedAsync(string query) =>
        Positions((await api.Anonymous.Data(HttpMethod.Get, "/api/questions?" + query))["items"]!);

    [Fact]
    public async Task An_ordered_category_keeps_its_sequence_on_every_list()
    {
        var angular = await AngularAsync();
        var bank = $"categoryId={angular}&sortBy=ReadingOrder&sortDescending=false&pageSize=10";

        // Ordered before pagination, neither level nor topic overriding it.
        Assert.Equal(Enumerable.Range(1, 10), await PagedAsync(bank));
        Assert.Equal(Enumerable.Range(11, 10), await PagedAsync(bank + "&page=2"));
        // The dashboard's default (newest first) reads the set 1..60 too.
        Assert.Equal(Enumerable.Range(1, 10), await PagedAsync($"categoryId={angular}&pageSize=10"));

        var filtered = await PagedAsync(bank.Replace("pageSize=10", "pageSize=100") + "&level=0");
        Assert.NotEmpty(filtered);
        Assert.Equal(filtered.Order(), filtered);

        Assert.Equal(Enumerable.Range(1, 60), Positions(await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/by-category/{angular}")));
        var topic = await api.WithDbAsync(db => db.Questions.Where(q => q.CategoryId == angular && q.DisplayOrder == 1).Select(q => q.SubCategoryId).SingleAsync());
        var inTopic = Positions(await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/by-subcategory/{topic}"));
        Assert.Equal(inTopic.Order(), inTopic);
    }

    [Fact]
    public async Task Other_categories_are_not_reordered_and_the_ordered_one_follows_them_in_the_bank()
    {
        var angular = await AngularAsync();
        var all = (await api.Anonymous.Data(HttpMethod.Get, "/api/questions?sortBy=ReadingOrder&sortDescending=false&pageSize=100"))["items"]!.AsArray();
        var byLevel = (await api.Anonymous.Data(HttpMethod.Get, "/api/questions?sortBy=Level&sortDescending=false&pageSize=100"))["items"]!.AsArray();

        static int[] Others(JsonArray items, int ordered) =>
            items.Where(q => q!.Number("categoryId") != ordered).Select(q => q!.Number("id")).ToArray();

        var others = Others(all, angular);
        Assert.NotEmpty(others);
        Assert.Equal(Others(byLevel, angular).Take(others.Length), others.Take(Others(byLevel, angular).Length));
        Assert.All(all.Take(others.Length), q => Assert.NotEqual(angular, q!.Number("categoryId")));
    }

    [Fact]
    public async Task Leaving_the_category_drops_the_position()
    {
        // A set of its own, so the other tests keep reading an untouched Angular.
        var (ordered, sameTopic) = await NewModuleAsync("Order move");
        var (other, module) = await NewModuleAsync("Order move other");
        var first = await NewQuestionAsync(ordered, sameTopic, "الأول");
        var second = await NewQuestionAsync(ordered, sameTopic, "الثاني");
        await api.WithDbAsync(db => db.Questions.Where(q => q.Id == first).ExecuteUpdateAsync(s => s.SetProperty(q => q.DisplayOrder, 1)));
        await api.WithDbAsync(db => db.Questions.Where(q => q.Id == second).ExecuteUpdateAsync(s => s.SetProperty(q => q.DisplayOrder, 2)));
        async Task<int?> Position(int id) => await api.WithDbAsync(db => db.Questions.Where(q => q.Id == id).Select(q => q.DisplayOrder).SingleAsync());

        // Moving inside the category keeps it.
        await api.Admin.Data(HttpMethod.Post, "/api/questions/bulk/move", new { ids = new[] { second }, categoryId = ordered, subCategoryId = sameTopic });
        Assert.Equal(2, await Position(second));

        await api.Admin.Data(HttpMethod.Post, "/api/questions/bulk/move", new { ids = new[] { first }, categoryId = other, subCategoryId = module });
        await api.Admin.Data(HttpMethod.Put, $"/api/questions/{second}", new { categoryId = other, subCategoryId = module });
        Assert.Null(await Position(first));
        Assert.Null(await Position(second));
    }
}
