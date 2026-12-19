namespace Infrastructure.Services;

public sealed class RefreshTokenCleanupOptions
{
    public const string SectionName = "RefreshTokenCleanup";

    public bool Enabled { get; set; } = true;
    public int IntervalDays { get; set; } = 7;
    public int BatchSize { get; set; } = 500;
    public int RevokedRetentionDays { get; set; } = 7;
}
