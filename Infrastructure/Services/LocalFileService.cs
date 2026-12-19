using Application.Abstractions;
using Microsoft.AspNetCore.Hosting;

namespace Infrastructure.Services;

public sealed class LocalFileService(IWebHostEnvironment environment) : IFileService
{
    private string RootPath
    {
        get
        {
            var root = string.IsNullOrWhiteSpace(environment.WebRootPath)
                ? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot")
                : environment.WebRootPath;
            Directory.CreateDirectory(root);
            return root;
        }
    }

    public async Task<string> SaveFileAsync(Stream content, string extension, string folderName, CancellationToken cancellationToken = default)
    {
        var folder = Path.Combine(RootPath, folderName);
        Directory.CreateDirectory(folder);
        var fileName = $"{Guid.NewGuid()}{extension}";

        await using var file = new FileStream(Path.Combine(folder, fileName), FileMode.CreateNew);
        await content.CopyToAsync(file, cancellationToken);
        return $"/{folderName.Trim('/')}/{fileName}";
    }

    public bool DeleteFile(string filePath)
    {
        if (string.IsNullOrWhiteSpace(filePath)) return false;

        var uploads = Path.GetFullPath(Path.Combine(RootPath, "uploads")) + Path.DirectorySeparatorChar;
        var fullPath = Path.GetFullPath(Path.Combine(RootPath, filePath.TrimStart('/', '\\')));
        if (!fullPath.StartsWith(uploads, StringComparison.OrdinalIgnoreCase)) return false;

        if (File.Exists(fullPath)) File.Delete(fullPath);
        return true;
    }
}
