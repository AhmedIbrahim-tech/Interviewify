using Infrastructure.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net;
using System.Text.Json.Nodes;

// Each fixture passes its database through an environment variable, so fixtures must not start in parallel.
[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace API.Tests;

/// <summary>
/// The real API over a throwaway LocalDB database, created and seeded on start and dropped at the end.
/// The developer's own database is never touched.
/// </summary>
public sealed class ApiFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly string _database = $"Interviewify_Tests_{Guid.NewGuid():N}";

    public HttpClient Anonymous { get; private set; } = null!;
    public HttpClient Admin { get; private set; } = null!;
    public HttpClient Reader { get; private set; } = null!;

    private readonly string _environment;

    public ApiFixture() : this("Development") { }

    internal ApiFixture(string environment)
    {
        _environment = environment;
        Environment.SetEnvironmentVariable("ConnectionStrings__DefaultConnection",
            $@"Server=(localdb)\MSSQLLocalDB;Database={_database};Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True");
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder) => builder.UseEnvironment(_environment).UseSetting("RateLimiting:LoginPerMinute", "1000");

    public async Task InitializeAsync()
    {
        Anonymous = CreateClient();
        Admin = await SignedInAsync("admin@interviewify.local", "Admin@123");
        Reader = await SignedInAsync("user@interviewify.local", "User@123");
    }

    public async Task<HttpClient> SignedInAsync(string email, string password)
    {
        var client = CreateClient();
        var login = await client.PostAsJsonAsync("/api/auth/login", new { email, password });
        login.EnsureSuccessStatusCode();
        var token = (await login.Content.ReadFromJsonAsync<JsonNode>())!["data"]!["accessToken"]!.GetValue<string>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    public async Task<T> WithDbAsync<T>(Func<ApplicationDbContext, Task<T>> read)
    {
        using var scope = Services.CreateScope();
        return await read(scope.ServiceProvider.GetRequiredService<ApplicationDbContext>());
    }

    async Task IAsyncLifetime.DisposeAsync()
    {
        // Guard: only ever drop the database this run created.
        Assert.StartsWith("Interviewify_Tests_", _database);
        await WithDbAsync(db => db.Database.EnsureDeletedAsync());
        await base.DisposeAsync();
    }
}

public static class Api
{
    public static async Task<(HttpStatusCode Status, JsonNode Body)> Send(this HttpClient client, HttpMethod method, string url, object? body = null)
    {
        using var request = new HttpRequestMessage(method, url);
        if (body is not null) request.Content = JsonContent.Create(body);
        using var response = await client.SendAsync(request);
        var text = await response.Content.ReadAsStringAsync();
        return (response.StatusCode, text.Length == 0 ? new JsonObject() : JsonNode.Parse(text)!);
    }

    /// <summary>Asserts the status and returns <c>data</c>.</summary>
    public static async Task<JsonNode> Data(this HttpClient client, HttpMethod method, string url, object? body = null, HttpStatusCode expected = HttpStatusCode.OK)
    {
        var (status, json) = await client.Send(method, url, body);
        Assert.True(status == expected, $"{method} {url} -> {(int)status}: {json.ToJsonString()}");
        return json["data"]!;
    }

    /// <summary>Asserts a failure: status, envelope and stable code.</summary>
    public static async Task<JsonNode> Fails(this HttpClient client, HttpMethod method, string url, HttpStatusCode expected, string code, object? body = null)
    {
        var (status, json) = await client.Send(method, url, body);
        Assert.True(status == expected, $"{method} {url} -> {(int)status}: {json.ToJsonString()}");
        Assert.False(json["succeeded"]!.GetValue<bool>());
        Assert.Equal(code, json["code"]!.GetValue<string>());
        Assert.False(string.IsNullOrWhiteSpace(json["message"]!.GetValue<string>()));
        Assert.False(string.IsNullOrWhiteSpace(json["traceId"]!.GetValue<string>()));
        return json;
    }

    public static bool HasValidationError(this JsonNode json, string fieldName) =>
        json["validationErrors"]?.AsArray().Any(v => v?["name"]?.GetValue<string>() == fieldName) == true;

    public static string Text(this JsonNode node, string property) => node[property]!.GetValue<string>();
    public static int Number(this JsonNode node, string property) => node[property]!.GetValue<int>();
}
