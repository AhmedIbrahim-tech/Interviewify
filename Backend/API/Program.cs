using API.ErrorHandling;
using API.Extensions;
using API.Services;
using Application.Abstractions;
using Application;
using Infrastructure.Data.Seeding;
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

public partial class Program;
