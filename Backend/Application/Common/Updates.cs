using System.Security.Cryptography;
using System.Text;

namespace Application.Common;

/// <summary>
/// Update (PUT) semantics, shared by every module:
/// a field that is absent or null is left as it is; an empty string clears an optional field.
/// Nothing is ever erased by leaving it out.
/// </summary>
public static class Updates
{
    /// <summary>For nullable columns.</summary>
    public static string? Optional(string? current, string? incoming) =>
        incoming is null ? current : string.IsNullOrWhiteSpace(incoming) ? null : incoming;

    /// <summary>
    /// A fingerprint of a record's editable values. An edit form sends back the version it loaded,
    /// so saving over someone else's newer change is refused instead of silently overwriting it.
    /// </summary>
    public static string Version(params object?[] values) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(string.Join('\u001F', values))))[..16];

    public static bool IsStale(string? sent, string current) => sent is not null && sent != current;
}
