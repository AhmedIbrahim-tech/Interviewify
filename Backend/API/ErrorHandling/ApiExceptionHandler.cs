using Application.Common;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;

namespace API.ErrorHandling;

/// <summary>Logs the exception and answers with a safe message; details never leave the server.</summary>
public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        var (code, message) = exception switch
        {
            // A unique or foreign key rejected the change; the single SaveChanges was rolled back.
            DbUpdateException => (ErrorCodes.Conflict, Messages.SaveConflict),
            BadHttpRequestException { StatusCode: StatusCodes.Status413PayloadTooLarge } => (ErrorCodes.PayloadTooLarge, Messages.FileTooLarge),
            BadHttpRequestException => (ErrorCodes.ValidationFailed, Messages.ValidationFailed),
            _ => (ErrorCodes.ServerError, Messages.UnexpectedError),
        };
        logger.LogError(exception, "Request {Method} {Path} failed. TraceId {TraceId}",
            context.Request.Method, context.Request.Path, ErrorResponses.TraceId(context));
        await ErrorResponses.WriteAsync(context, code, message);
        return true;
    }
}
