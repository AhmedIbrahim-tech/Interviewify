using System.Diagnostics;
using System.Net;
using Application.Common;
using Domain.Common;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace API.ErrorHandling;

/// <summary>Builds the failure envelope and decides its HTTP status.</summary>
public static class ErrorResponses
{
    public static HttpStatusCode HttpStatusOf(string? code) => code switch
    {
        ErrorCodes.Unauthorized => HttpStatusCode.Unauthorized,
        ErrorCodes.Forbidden => HttpStatusCode.Forbidden,
        ErrorCodes.NotFound => HttpStatusCode.NotFound,
        ErrorCodes.MethodNotAllowed => HttpStatusCode.MethodNotAllowed,
        ErrorCodes.Conflict or ErrorCodes.StaleData => HttpStatusCode.Conflict,
        ErrorCodes.PayloadTooLarge => HttpStatusCode.RequestEntityTooLarge,
        ErrorCodes.UnsupportedMediaType => HttpStatusCode.UnsupportedMediaType,
        ErrorCodes.TooManyRequests => HttpStatusCode.TooManyRequests,
        ErrorCodes.ServerError => HttpStatusCode.InternalServerError,
        _ => HttpStatusCode.BadRequest,
    };

    public static string TraceId(HttpContext context) => Activity.Current?.TraceId.ToString() ?? context.TraceIdentifier;

    /// <summary>For failures raised outside a controller action.</summary>
    public static Task WriteAsync(HttpContext context, string code, string message, int? status = null)
    {
        var httpStatus = status is { } s ? (HttpStatusCode)s : HttpStatusOf(code);
        context.Response.StatusCode = (int)httpStatus;
        var body = GenericBaseResponse<object>.Fail(message, httpStatus, code: code);
        body.TraceId = TraceId(context);
        return context.Response.WriteAsJsonAsync(body);
    }

    /// <summary>Gives the framework's empty error responses (401, 403, 404, 405, 415) the same body.</summary>
    public static Task WriteStatusPageAsync(HttpContext context)
    {
        var (code, message) = context.Response.StatusCode switch
        {
            401 => (ErrorCodes.Unauthorized, Messages.SignInRequired),
            403 => (ErrorCodes.Forbidden, Messages.NotAllowed),
            404 => (ErrorCodes.NotFound, Messages.ResourceNotFound),
            405 => (ErrorCodes.MethodNotAllowed, Messages.MethodNotAllowed),
            413 => (ErrorCodes.PayloadTooLarge, Messages.FileTooLarge),
            415 => (ErrorCodes.UnsupportedMediaType, Messages.UnsupportedMediaType),
            429 => (ErrorCodes.TooManyRequests, Messages.TooManyRequests),
            >= 500 => (ErrorCodes.ServerError, Messages.UnexpectedError),
            _ => (ErrorCodes.ValidationFailed, Messages.ValidationFailed),
        };
        return WriteAsync(context, code, message, context.Response.StatusCode);
    }

    /// <summary>A 400 naming the invalid fields.</summary>
    public static IActionResult Invalid(HttpContext context, IDictionary<string, string[]> fieldErrors)
    {
        var validationErrors = fieldErrors
            .SelectMany(kv => kv.Value.Select(msg => new ValidationError(kv.Key, msg)))
            .ToList();
        var body = GenericBaseResponse<object>.ValidationFail(validationErrors, Messages.ValidationFailed);
        body.TraceId = TraceId(context);
        return new BadRequestObjectResult(body);
    }

    /// <summary>Model binding errors (bad query values, malformed JSON), without parser details.</summary>
    public static IActionResult InvalidModel(ActionContext context) => Invalid(context.HttpContext, context.ModelState
        .Where(entry => entry.Value?.ValidationState == ModelValidationState.Invalid)
        .ToDictionary(entry => FieldName(entry.Key), _ => new[] { Messages.InvalidValue }));

    public static string FieldName(string name) =>
        string.IsNullOrEmpty(name) || name.StartsWith('$') ? "body" : char.ToLowerInvariant(name[0]) + name[1..];
}
