using System.Net;
using Domain.Common;

namespace Application.Common;

public class ResponseHandler
{
    public GenericBaseResponse<T> Success<T>(T? data, string? message = null) =>
        GenericBaseResponse<T>.Success(data, message);

    public GenericBaseResponse<IReadOnlyList<T>> SuccessList<T>(IEnumerable<T> items, string? message = null) =>
        GenericBaseResponse<IReadOnlyList<T>>.Success(items.ToList(), message);

    public GenericBaseResponse<T> Created<T>(T? data, string? message = null) =>
        GenericBaseResponse<T>.Created(data, message);

    public GenericBaseResponse<T> NotFound<T>(string message = "العنصر المطلوب غير موجود.") =>
        GenericBaseResponse<T>.NotFound(message);

    public GenericBaseResponse<T> Fail<T>(string message, string? code = null) =>
        GenericBaseResponse<T>.Fail(message, code: code);

    public GenericBaseResponse<T> Fail<T>(
        string message,
        HttpStatusCode statusCode,
        List<string>? errors = null,
        List<ValidationError>? validationErrors = null,
        string? code = null) =>
        GenericBaseResponse<T>.Fail(message, statusCode, errors, validationErrors, code);

    public GenericBaseResponse<T> ValidationFail<T>(
        List<ValidationError> validationErrors,
        string message = "تحقق من البيانات المدخلة.") =>
        GenericBaseResponse<T>.ValidationFail(validationErrors, message);

    public GenericBaseResponse<T> Conflict<T>(string message = "تعارض في البيانات.", string? code = "conflict") =>
        GenericBaseResponse<T>.Conflict(message, code);

    public GenericBaseResponse<T> Unauthorized<T>(string message = "غير مصرح.", string? code = "unauthorized") =>
        GenericBaseResponse<T>.Unauthorized(message, code);

    public GenericBaseResponse<T> Forbidden<T>(string message = "ليس لديك صلاحية.", string? code = "forbidden") =>
        GenericBaseResponse<T>.Forbidden(message, code);
}
