namespace Application.Common;

/// <summary>The one response envelope of the API, for success and failure alike.</summary>
public class ApiResult<T> : IApiResult
{
    public bool IsSuccess { get; set; }
    public T? Data { get; set; }
    public string? Message { get; set; }
    public IEnumerable<string>? Errors { get; set; }
    public string? Code { get; set; }
    public IDictionary<string, string[]>? FieldErrors { get; set; }
    public string? TraceId { get; set; }

    public static ApiResult<T> Success(T data, string? message = null) => new()
    {
        IsSuccess = true,
        Data = data,
        Message = message
    };

    public static ApiResult<T> Failure(string message, string code = ErrorCodes.ValidationFailed) => new()
    {
        IsSuccess = false,
        Message = message,
        Code = code
    };

    public static ApiResult<T> NotFound(string message) => Failure(message, ErrorCodes.NotFound);
    public static ApiResult<T> Conflict(string message) => Failure(message, ErrorCodes.Conflict);

    public static ApiResult<T> Invalid(IDictionary<string, string[]> fieldErrors, string message) => new()
    {
        IsSuccess = false,
        Message = message,
        Code = ErrorCodes.ValidationFailed,
        FieldErrors = fieldErrors,
        Errors = fieldErrors.SelectMany(e => e.Value).ToArray()
    };

    public static ApiResult<T> InvalidField(string field, string message) =>
        Invalid(new Dictionary<string, string[]> { [field] = [message] }, message);
}
