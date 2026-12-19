namespace Application.Features.Uploads.Validators;

/// <summary>
/// Uploads are served from the site's own origin, so only real images are accepted: the extension
/// and the first bytes must agree. HTML or SVG renamed to .png is refused.
/// </summary>
public static class ImageFileRule
{
    public const long MaxBytes = 2 * 1024 * 1024;
    public const int HeaderLength = 12;

    public static bool Matches(ReadOnlySpan<byte> header, string extension) =>
        header.Length >= HeaderLength && extension.ToLowerInvariant() switch
        {
            ".png" => header.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47]),
            ".jpg" or ".jpeg" => header.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]),
            ".gif" => header.StartsWith("GIF8"u8),
            ".webp" => header.StartsWith("RIFF"u8) && header[8..].StartsWith("WEBP"u8),
            _ => false,
        };
}
