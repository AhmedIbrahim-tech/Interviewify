using Application.Common;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace API.ErrorHandling;

/// <summary>Builds the failure envelope and decides its HTTP status.</summary>
public static class ErrorResponses
{
    public static int StatusOf(string? code) => code switch
    {
        ErrorCodes.Unauthorized => StatusCodes.Status401Unauthorized,
        ErrorCodes.Forbidden => StatusCodes.Status403Forbidden,
        ErrorCodes.NotFound => StatusCodes.Status404NotFound,
        ErrorCodes.MethodNotAllowed => StatusCodes.Status405MethodNotAllowed,
        ErrorCodes.Conflict or ErrorCodes.StaleData => StatusCodes.Status409Conflict,
        ErrorCodes.PayloadTooLarge => StatusCodes.Status413PayloadTooLarge,
        ErrorCodes.UnsupportedMediaType => StatusCodes.Status415UnsupportedMediaType,
        ErrorCodes.TooManyRequests => StatusCodes.Status429TooManyRequests,
        ErrorCodes.ServerError => StatusCodes.Status500InternalServerError,
        _ => StatusCodes.Status400BadRequest,
    };

    public static string TraceId(HttpContext context) => Activity.Current?.TraceId.ToString() ?? context.TraceIdentifier;

    /// <summary>For failures raised outside a controller action.</summary>
    public static Task WriteAsync(HttpContext context, string code, string message, int? status = null)
    {
        context.Response.StatusCode = status ?? StatusOf(code);
        var body = ApiResult<object>.Failure(message, code);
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
        var body = ApiResult<object>.Invalid(fieldErrors, Messages.ValidationFailed);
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
