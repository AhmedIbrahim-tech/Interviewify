using Application.Common;
using Application.Features.Account.Services;
using Application.Features.Auth.Services;
using Application.Features.Categories.Services;
using Application.Features.Categories.Validators;
using Application.Features.Lookups.Services;
using Application.Features.Questions.Services;
using Application.Features.SubCategories.Services;
using Application.Features.Users.Services;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using System.Globalization;

namespace Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<ISubCategoryService, SubCategoryService>();
        services.AddScoped<IQuestionService, QuestionService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<ILookupService, LookupService>();
        services.AddScoped<IAccountStatsService, AccountStatsService>();

        // FluentValidation ships Arabic messages; only the field names need translating.
        ValidatorOptions.Global.LanguageManager.Culture = new CultureInfo("ar");
        ValidatorOptions.Global.DisplayNameResolver = (_, member, _) => member is null ? null : FieldNames.Arabic(member.Name);
        services.AddValidatorsFromAssemblyContaining<CreateCategoryValidator>();
        return services;
    }
}
