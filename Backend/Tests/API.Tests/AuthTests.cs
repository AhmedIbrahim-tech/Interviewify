using System.Net.Http.Json;
using System.Net;

namespace API.Tests;

public sealed class AuthTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private static object Credentials(string email, string password) => new { email, password };

    [Fact]
    public async Task Wrong_password_is_401_and_bad_input_is_400_with_field_errors()
    {
        await api.Anonymous.Fails(HttpMethod.Post, "/api/auth/login", HttpStatusCode.Unauthorized, "unauthorized",
            Credentials("admin@interviewify.local", "nope"));
        var invalid = await api.Anonymous.Fails(HttpMethod.Post, "/api/auth/login", HttpStatusCode.BadRequest, "validation_failed",
            Credentials("not-an-email", ""));
        Assert.True(invalid.HasValidationError("email"));
        Assert.True(invalid.HasValidationError("password"));
    }

    [Fact]
    public async Task Refresh_rotates_the_token_and_logout_revokes_it()
    {
        var login = await api.Anonymous.Data(HttpMethod.Post, "/api/auth/login", Credentials("user@interviewify.local", "User@123"));
        var first = login.Text("refreshToken");

        var refreshed = await api.Anonymous.Data(HttpMethod.Post, "/api/auth/refresh", new { refreshToken = first });
        await api.Anonymous.Fails(HttpMethod.Post, "/api/auth/refresh", HttpStatusCode.Unauthorized, "unauthorized", new { refreshToken = first });

        var second = refreshed.Text("refreshToken");
        await api.Anonymous.Data(HttpMethod.Post, "/api/auth/logout", new { refreshToken = second });
        await api.Anonymous.Fails(HttpMethod.Post, "/api/auth/refresh", HttpStatusCode.Unauthorized, "unauthorized", new { refreshToken = second });
    }

    [Theory]
    [InlineData("/api/users")]
    [InlineData("/api/questions/status-counts")]
    [InlineData("/api/users/summary")]
    public async Task Admin_endpoints_refuse_visitors_and_readers(string url)
    {
        await api.Anonymous.Fails(HttpMethod.Get, url, HttpStatusCode.Unauthorized, "unauthorized");
        await api.Reader.Fails(HttpMethod.Get, url, HttpStatusCode.Forbidden, "forbidden");
        await api.Admin.Data(HttpMethod.Get, url);
    }

    [Fact]
    public async Task Readers_cannot_change_content()
    {
        await api.Reader.Fails(HttpMethod.Delete, "/api/questions/1", HttpStatusCode.Forbidden, "forbidden");
        await api.Anonymous.Fails(HttpMethod.Patch, "/api/questions/1/toggle-status", HttpStatusCode.Unauthorized, "unauthorized");
    }

    [Fact]
    public async Task Unknown_addresses_and_methods_answer_with_the_same_envelope()
    {
        await api.Anonymous.Fails(HttpMethod.Get, "/api/nothing", HttpStatusCode.NotFound, "not_found");
        await api.Anonymous.Fails(HttpMethod.Delete, "/api/auth/login", HttpStatusCode.MethodNotAllowed, "method_not_allowed");
        using var text = new StringContent("email=x", System.Text.Encoding.UTF8, "text/plain");
        using var response = await api.Anonymous.PostAsync("/api/auth/login", text);
        Assert.Equal(HttpStatusCode.UnsupportedMediaType, response.StatusCode);
    }

    [Fact]
    public async Task A_suspended_account_cannot_sign_in_and_admins_cannot_lock_themselves_out()
    {
        var created = await api.Admin.Data(HttpMethod.Post, "/api/users",
            new { fullName = "مستخدم مؤقت", email = "temp@example.com", password = "Temp@123", role = "User" }, HttpStatusCode.Created);
        await api.Admin.Data(HttpMethod.Patch, $"/api/users/{created.Number("id")}/toggle-status");
        await api.Anonymous.Fails(HttpMethod.Post, "/api/auth/login", HttpStatusCode.Forbidden, "forbidden",
            Credentials("temp@example.com", "Temp@123"));
        await api.Admin.Fails(HttpMethod.Post, "/api/users", HttpStatusCode.Conflict, "conflict",
            new { fullName = "Duplicate", email = "temp@example.com", password = "Temp@123", role = "User" });

        var me = (await api.Admin.Data(HttpMethod.Get, "/api/account/profile")).Number("id");
        await api.Admin.Fails(HttpMethod.Delete, $"/api/users/{me}", HttpStatusCode.Conflict, "conflict");
        await api.Admin.Fails(HttpMethod.Patch, $"/api/users/{me}/toggle-status", HttpStatusCode.Conflict, "conflict");
        await api.Admin.Fails(HttpMethod.Put, $"/api/users/{me}", HttpStatusCode.Conflict, "conflict",
            new { fullName = "Ahmed", email = "admin@interviewify.local", role = "User" });
    }

    [Fact]
    public async Task Updating_a_user_without_a_picture_or_role_keeps_both()
    {
        var created = await api.Admin.Data(HttpMethod.Post, "/api/users",
            new { fullName = "Picture Owner", email = "picture@example.com", password = "Temp@123", role = "Admin", profilePicture = "/uploads/profiles/a.png" },
            HttpStatusCode.Created);
        var id = created.Number("id");

        var renamed = await api.Admin.Data(HttpMethod.Put, $"/api/users/{id}", new { fullName = "Renamed", email = "picture@example.com" });
        Assert.Equal("/uploads/profiles/a.png", renamed.Text("profilePicture"));
        Assert.Equal("Admin", renamed.Text("role"));

        var cleared = await api.Admin.Data(HttpMethod.Put, $"/api/users/{id}", new { fullName = "Renamed", email = "picture@example.com", profilePicture = "" });
        Assert.Null(cleared["profilePicture"]);

        var client = await api.SignedInAsync("picture@example.com", "Temp@123");
        var profile = await client.Data(HttpMethod.Put, "/api/account/profile", new { fullName = "Self", email = "picture@example.com", role = "User" });
        Assert.Equal("Admin", profile.Text("role")); // the profile endpoint cannot change the role
    }

    [Fact]
    public async Task Uploads_accept_real_images_only_and_deletion_cannot_leave_the_uploads_folder()
    {
        async Task<HttpStatusCode> Upload(string name, byte[] bytes)
        {
            using var form = new MultipartFormDataContent { { new ByteArrayContent(bytes), "file", name } };
            using var response = await api.Reader.PostAsync("/api/uploads/general?folder=tests", form);
            if (response.IsSuccessStatusCode)
            {
                var path = (await response.Content.ReadFromJsonAsync<System.Text.Json.Nodes.JsonNode>())!.Text("data");
                await api.Admin.Data(HttpMethod.Delete, $"/api/uploads?filePath={Uri.EscapeDataString(path)}");
            }
            return response.StatusCode;
        }

        byte[] png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0x0D];
        Assert.Equal(HttpStatusCode.OK, await Upload("photo.png", png));
        Assert.Equal(HttpStatusCode.UnsupportedMediaType, await Upload("page.html", "<script>alert(1)</script>"u8.ToArray()));
        Assert.Equal(HttpStatusCode.UnsupportedMediaType, await Upload("fake.png", "<script>alert(1)</script>"u8.ToArray()));
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, await Upload("big.png", [.. png, .. new byte[3 * 1024 * 1024]]));

        await api.Admin.Fails(HttpMethod.Delete, "/api/uploads?filePath=uploads/../../appsettings.json", HttpStatusCode.BadRequest, "validation_failed");
        await api.Reader.Fails(HttpMethod.Delete, "/api/uploads?filePath=uploads/x.png", HttpStatusCode.Forbidden, "forbidden");
    }

    [Fact]
    public async Task Disabling_a_user_revokes_all_active_refresh_tokens_and_access_token_is_five_minutes()
    {
        var created = await api.Admin.Data(HttpMethod.Post, "/api/users",
            new { fullName = "Temp User", email = "disableme@example.com", password = "Temp@123", role = "User" },
            HttpStatusCode.Created);
        var userId = created.Number("id");

        var login = await api.Anonymous.Data(HttpMethod.Post, "/api/auth/login", Credentials("disableme@example.com", "Temp@123"));
        var refreshToken = login.Text("refreshToken");
        var expiresAt = DateTime.Parse(login.Text("accessTokenExpiration")).ToUniversalTime();
        Assert.InRange((expiresAt - DateTime.UtcNow).TotalMinutes, 3.5, 5.5);

        await api.Admin.Data(HttpMethod.Patch, $"/api/users/{userId}/toggle-status");

        var storedRevoked = await api.WithDbAsync(db =>
            Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.AllAsync(
                db.RefreshTokens.Where(rt => rt.UserId == userId), rt => rt.IsRevoked));
        Assert.True(storedRevoked);

        await api.Anonymous.Fails(HttpMethod.Post, "/api/auth/refresh", HttpStatusCode.Unauthorized, "unauthorized", new { refreshToken });
        await api.Anonymous.Fails(HttpMethod.Post, "/api/auth/login", HttpStatusCode.Forbidden, "forbidden", Credentials("disableme@example.com", "Temp@123"));
    }
}
