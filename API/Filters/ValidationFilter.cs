using API.ErrorHandling;
using FluentValidation;
using Microsoft.AspNetCore.Mvc.Filters;

namespace API.Filters;

/// <summary>Runs the registered FluentValidation validator of every action argument.</summary>
public sealed class ValidationFilter(IServiceProvider services) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        foreach (var argument in context.ActionArguments.Values)
        {
            if (argument is null) continue;
            if (services.GetService(typeof(IValidator<>).MakeGenericType(argument.GetType())) is not IValidator validator) continue;

            var validation = await validator.ValidateAsync(new ValidationContext<object>(argument), context.HttpContext.RequestAborted);
            if (validation.IsValid) continue;

            context.Result = ErrorResponses.Invalid(context.HttpContext, validation.Errors
                .GroupBy(e => ErrorResponses.FieldName(e.PropertyName))
                .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray()));
            return;
        }
        await next();
    }
}
