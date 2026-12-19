using System.Net;
using Application.Common;
using Domain.Common;
using FluentValidation;
using MediatR;

namespace Application.Common.Behaviors;

public sealed class ValidationBehavior<TRequest, TResponse>(IEnumerable<IValidator<TRequest>> validators)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (!validators.Any())
        {
            return await next();
        }

        var context = new ValidationContext<TRequest>(request);
        var validationResults = await Task.WhenAll(
            validators.Select(v => v.ValidateAsync(context, cancellationToken)));

        var failures = validationResults
            .SelectMany(r => r.Errors)
            .Where(f => f != null)
            .ToList();

        if (failures.Count != 0)
        {
            var validationErrors = failures
                .Select(f =>
                {
                    var prop = f.PropertyName.StartsWith("Body.", StringComparison.Ordinal)
                        ? f.PropertyName[5..]
                        : f.PropertyName;
                    var name = string.IsNullOrEmpty(prop) ? "body" : char.ToLowerInvariant(prop[0]) + prop[1..];
                    return new ValidationError(name, f.ErrorMessage);
                })
                .ToList();

            if (typeof(TResponse).IsGenericType &&
                typeof(TResponse).GetGenericTypeDefinition() == typeof(GenericBaseResponse<>))
            {
                var responseType = typeof(TResponse);
                var response = Activator.CreateInstance(responseType);
                if (response != null)
                {
                    responseType.GetProperty(nameof(GenericBaseResponse<object>.Succeeded))?.SetValue(response, false);
                    responseType.GetProperty(nameof(GenericBaseResponse<object>.StatusCode))?.SetValue(response, HttpStatusCode.BadRequest);
                    responseType.GetProperty(nameof(GenericBaseResponse<object>.Code))?.SetValue(response, ErrorCodes.ValidationFailed);
                    responseType.GetProperty(nameof(GenericBaseResponse<object>.Message))?.SetValue(response, Messages.ValidationFailed);
                    responseType.GetProperty(nameof(GenericBaseResponse<object>.Errors))?.SetValue(response, validationErrors.Select(v => v.Description).ToList());
                    responseType.GetProperty(nameof(GenericBaseResponse<object>.ValidationErrors))?.SetValue(response, validationErrors);

                    return (TResponse)response;
                }
            }

            throw new ValidationException(failures);
        }

        return await next();
    }
}
