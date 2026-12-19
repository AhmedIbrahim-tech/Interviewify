using API.ErrorHandling;
using Application.Common;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc;

namespace API.Filters;

/// <summary>A failed result can never leave as 200: its error code sets the status.</summary>
public sealed class ApiResultStatusFilter : IResultFilter
{
    public void OnResultExecuting(ResultExecutingContext context)
    {
        if (context.Result is not ObjectResult { Value: IApiResult { IsSuccess: false } result } response) return;
        response.StatusCode = ErrorResponses.StatusOf(result.Code);
        result.TraceId = ErrorResponses.TraceId(context.HttpContext);
    }

    public void OnResultExecuted(ResultExecutedContext context) { }
}
