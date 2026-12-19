using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Net.Http.Json;

namespace API.Tests;

public sealed class SecurityTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    [Fact]
    public async Task Repeated_sign_in_attempts_are_throttled()
    {
        using var factory = api.WithWebHostBuilder(builder => builder.UseSetting("RateLimiting:LoginPerMinute", "2"));
        using var client = factory.CreateClient();
        var attempt = new { email = "nobody@interviewify.local", password = "wrong-password" };

        await client.PostAsJsonAsync("/api/auth/login", attempt);
        await client.PostAsJsonAsync("/api/auth/login", attempt);

        await client.Fails(HttpMethod.Post, "/api/auth/login", HttpStatusCode.TooManyRequests, "too_many_requests", attempt);
    }

    [Fact]
    public async Task Production_never_creates_the_sample_accounts()
    {
        var production = new ApiFixture("Production");
        try
        {
            using var client = production.CreateClient();
            Assert.Equal(0, await production.WithDbAsync(db => db.Users.CountAsync()));
        }
        finally
        {
            await ((IAsyncLifetime)production).DisposeAsync();
        }
    }
}
