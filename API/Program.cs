using API.ErrorHandling;
using API.Extensions;
using API.Services;
using Application.Abstractions;
using Application;
using Infrastructure.Data;
using Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
builder.Services.AddApiControllers();
builder.Services.AddApiDocumentation();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddJwtAuthentication(builder.Configuration);
builder.Services.AddLoginRateLimiting(builder.Configuration);

var app = builder.Build();

await DbSeeder.SeedAsync(app);

// Sample drafts are opt-in and never outside Development: `dotnet run --project API -- --seed-drafts`.
if (args.Contains("--seed-drafts"))
{
    if (!app.Environment.IsDevelopment())
        throw new InvalidOperationException("Sample draft questions can only be seeded in Development.");
    var (added, skipped) = await DraftQuestionSeeder.SeedAsync(app.Services);
    Console.WriteLine($"Draft questions: {added} added, {skipped} already present.");
    return;
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors();
app.UseExceptionHandler();
app.UseStatusCodePages(context => ErrorResponses.WriteStatusPageAsync(context.HttpContext));
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.UseStaticFiles();
app.MapControllers();

app.Run();

/// <summary>Visible to the integration tests.</summary>
public partial class Program;
