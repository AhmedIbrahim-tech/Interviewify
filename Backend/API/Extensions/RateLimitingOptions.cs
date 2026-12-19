namespace API.Extensions;

public sealed class RateLimitingOptions
{
    public const string SectionName = "RateLimiting";
    public int LoginPerMinute { get; set; } = 10;
}
