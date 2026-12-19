namespace Application.Common;

public interface IApiResult
{
    bool IsSuccess { get; }
    string? Code { get; }
    string? TraceId { get; set; }
}
