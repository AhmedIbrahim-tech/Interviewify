using System.Net;
using System.Text.Json.Nodes;

namespace API.Tests;

public sealed class QuestionExamplesTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private async Task<(int CategoryId, int ModuleId)> NewModuleAsync(string name)
    {
        var category = await api.Admin.Data(HttpMethod.Post, "/api/categories", new { name, description = "وصف", displayOrder = 60 }, HttpStatusCode.Created);
        var module = await api.Admin.Data(HttpMethod.Post, "/api/subcategories",
            new { name = $"{name} module", categoryId = category.Number("id"), displayOrder = 1 }, HttpStatusCode.Created);
        return (category.Number("id"), module.Number("id"));
    }

    private async Task<JsonNode> NewQuestionAsync(int categoryId, int moduleId, string title, bool isActive = true) =>
        await api.Admin.Data(HttpMethod.Post, "/api/questions", new
        {
            title,
            titleAr = "سؤال أمثلة؟",
            answer = "Answer",
            answerAr = "إجابة",
            categoryId,
            subCategoryId = moduleId,
            level = "Junior",
            isActive
        }, HttpStatusCode.Created);

    [Fact]
    public async Task Example_crud_ordering_and_partial_question_update_preservation()
    {
        var (categoryId, moduleId) = await NewModuleAsync("ExamplesCrud");
        var q = await NewQuestionAsync(categoryId, moduleId, "Question with examples");
        var qId = q.Number("id");

        var ex1 = await api.Admin.Data(HttpMethod.Post, $"/api/questions/{qId}/examples", new
        {
            title = "مثال عملي أول",
            explanation = "شرح عملي لاستخدام DI.",
            code = "services.AddScoped<IMyService, MyService>();",
            language = "csharp",
            type = "PracticalExample",
            displayOrder = 1
        }, HttpStatusCode.Created);

        var ex2 = await api.Admin.Data(HttpMethod.Post, $"/api/questions/{qId}/examples", new
        {
            title = "خطأ شائع",
            explanation = "حقن Scoped داخل Singleton يسبب Captive Dependency.",
            type = "CommonMistakes",
            displayOrder = 2
        }, HttpStatusCode.Created);

        var list = await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/{qId}/examples");
        var arr = list.AsArray();
        Assert.Equal(2, arr.Count);
        Assert.Equal(ex1.Number("id"), arr[0]!.Number("id"));
        Assert.Equal(ex2.Number("id"), arr[1]!.Number("id"));

        // Reorder: put ex2 first, ex1 second
        var reordered = await api.Admin.Data(HttpMethod.Put, $"/api/questions/{qId}/examples/reorder", new
        {
            exampleIds = new[] { ex2.Number("id"), ex1.Number("id") }
        });
        Assert.Equal(ex2.Number("id"), reordered.AsArray()[0]!.Number("id"));
        Assert.Equal(1, reordered.AsArray()[0]!.Number("displayOrder"));

        // Update ex1
        var updatedEx = await api.Admin.Data(HttpMethod.Put, $"/api/questions/{qId}/examples/{ex1.Number("id")}", new
        {
            title = "مثال عملي محدّث",
            explanation = "شرح محدّث.",
            code = "builder.Services.AddScoped<IMyService, MyService>();",
            language = "csharp",
            type = "CodeExample",
            displayOrder = 2
        });
        Assert.Equal("مثال عملي محدّث", updatedEx.Text("title"));
        Assert.Equal("CodeExample", updatedEx.Text("type"));

        // Partial update on parent question WITHOUT examples must NOT delete existing examples
        var qDetail = await api.Admin.Data(HttpMethod.Get, $"/api/questions/{qId}");
        await api.Admin.Data(HttpMethod.Put, $"/api/questions/{qId}", new
        {
            titleAr = "سؤال معدل",
            level = "Junior",
            version = qDetail.Text("version")
        });

        var afterQuestionUpdate = await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/{qId}");
        Assert.Equal("سؤال معدل", afterQuestionUpdate.Text("titleAr"));
        Assert.Null(afterQuestionUpdate["title"]);
        Assert.Equal(2, afterQuestionUpdate["examples"]!.AsArray().Count);

        // Delete ex2
        await api.Admin.Data(HttpMethod.Delete, $"/api/questions/{qId}/examples/{ex2.Number("id")}");
        var remaining = await api.Anonymous.Data(HttpMethod.Get, $"/api/questions/{qId}/examples");
        Assert.Single(remaining.AsArray());
    }

    [Fact]
    public async Task Examples_enforce_authorization_draft_visibility_and_validation()
    {
        var (categoryId, moduleId) = await NewModuleAsync("ExamplesAuth");
        var draft = await NewQuestionAsync(categoryId, moduleId, "Draft Question", isActive: false);
        var draftId = draft.Number("id");

        var created = await api.Admin.Data(HttpMethod.Post, $"/api/questions/{draftId}/examples", new
        {
            title = "مثال لمسودة",
            explanation = "شرح خاص بمسودة.",
            type = "RealWorldScenario",
            displayOrder = 1
        }, HttpStatusCode.Created);
        Assert.Equal("RealWorldScenario", created.Text("type"));

        // Draft examples hidden from anonymous & regular user
        await api.Anonymous.Fails(HttpMethod.Get, $"/api/questions/{draftId}/examples", HttpStatusCode.NotFound, "not_found");
        await api.Reader.Fails(HttpMethod.Get, $"/api/questions/{draftId}/examples", HttpStatusCode.NotFound, "not_found");

        // Admin can read draft examples
        var adminExamples = await api.Admin.Data(HttpMethod.Get, $"/api/questions/{draftId}/examples");
        Assert.Single(adminExamples.AsArray());

        // Anonymous & non-admin cannot mutate examples
        await api.Anonymous.Fails(HttpMethod.Post, $"/api/questions/{draftId}/examples", HttpStatusCode.Unauthorized, "unauthorized", new
        {
            title = "غير مصرح",
            explanation = "غير مصرح"
        });

        await api.Reader.Fails(HttpMethod.Post, $"/api/questions/{draftId}/examples", HttpStatusCode.Forbidden, "forbidden", new
        {
            title = "غير مصرح",
            explanation = "غير مصرح"
        });

        // Validation rejects empty title/explanation
        await api.Admin.Fails(HttpMethod.Post, $"/api/questions/{draftId}/examples", HttpStatusCode.BadRequest, "validation_failed", new
        {
            title = "",
            explanation = ""
        });
    }
}
